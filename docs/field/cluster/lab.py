"""Giro local lab. Setup is online. All services run in a new, loopback-only namespace."""
from pathlib import Path
import argparse
import hashlib
import os
import platform
import shutil
import signal
import subprocess
import sys
import tarfile
import tempfile
import urllib.request

HERE = Path(__file__).resolve().parent
DEST = Path.cwd() / ".venv/giro"
ENV = DEST / "python"
SERVER = DEST / "bin/nats-server"
ARCHIVE = "nats-server-v2.15.4-linux-amd64"
ARCHIVE_HASH = "f18e89a0646174fef4eae3ba9f6e8bec96f277657f089f1c2e6b51d3f37b9d85"
SERVER_HASH = "4ef06dde54af54896b9ea41baf3a1a72ff45ef7de4f345ea73e7d9f987086e7c"


def matches(path, expected):
    return path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == expected


def setup():
    if not shutil.which("uv"):
        raise SystemExit("Install uv to create the isolated Python environment.")
    SERVER.parent.mkdir(parents=True, exist_ok=True)
    if not matches(SERVER, SERVER_HASH):
        with tempfile.TemporaryDirectory(dir=DEST) as tmp:
            archive = Path(tmp) / "server.tgz"
            local = DEST / "nats.tgz"
            if matches(local, ARCHIVE_HASH):
                shutil.copyfile(local, archive)
            else:
                url = "https://github.com/nats-io/nats-server/releases/download/v2.15.4/" + ARCHIVE + ".tar.gz"
                with urllib.request.urlopen(url, timeout=60) as response, archive.open("wb") as output:
                    shutil.copyfileobj(response, output)
            if not matches(archive, ARCHIVE_HASH):
                raise SystemExit("NATS archive checksum mismatch")
            binary = Path(tmp) / "server"
            with tarfile.open(archive) as tar:
                binary.write_bytes(tar.extractfile(ARCHIVE + "/nats-server").read())
            if not matches(binary, SERVER_HASH):
                raise SystemExit("NATS server checksum mismatch")
            binary.chmod(0o700)
            binary.replace(SERVER)
    if not (ENV / "pyvenv.cfg").exists():
        subprocess.run(["uv", "--no-config", "venv", "--python", "3.14", str(ENV)], check=True)
    subprocess.run(["uv", "--no-config", "pip", "install", "--python", str(ENV / "bin/python"),
                    "--only-binary", ":all:", "--require-hashes", "-r", str(HERE / "requirements.lock")], check=True)
    print("Giro dependencies ready. No services started.")


def run(scenario):
    pg = next((Path("/usr/lib/postgresql") / v / "bin" for v in ("18", "17", "16")
               if (Path("/usr/lib/postgresql") / v / "bin/postgres").is_file()), None)
    if not pg or not matches(SERVER, SERVER_HASH) or not (ENV / "pyvenv.cfg").is_file():
        raise SystemExit("Check PostgreSQL binaries and run setup first.")
    # No inherited database, cloud, Kubernetes, proxy or application configuration.
    with tempfile.TemporaryDirectory(prefix="giro-", dir="/tmp") as tmp:
        env = dict(HOME=tmp, TMPDIR=tmp, PATH="/usr/bin:/usr/sbin:/bin", LANG="C.UTF-8",
                   DAGSTER_HOME=tmp, DAGSTER_DISABLE_TELEMETRY="1", PYTHONDONTWRITEBYTECODE="1")
        Path(tmp, "dagster.yaml").write_text("telemetry:\n  enabled: false\n")
        cmd = ["unshare", "-Un", "--map-current-user", "--keep-caps", "sh", "-ec",
               'ip link set lo up; exec "$@"', "sh", str(ENV / "bin/python"), "-I", "-B",
               str(HERE / "sandbox.py"), str(SERVER), str(pg), scenario]
        proc = subprocess.Popen(cmd, cwd=tmp, env=env, start_new_session=True)
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
        try:
            status = proc.wait(timeout=240)
        finally:
            # Only this launcher's private process group is eligible for cleanup.
            try:
                os.killpg(proc.pid, signal.SIGTERM)
                proc.wait(timeout=8)
            except ProcessLookupError:
                pass
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
                proc.wait()
        if status:
            raise SystemExit("Lab failed. Check the first error above. No external fallback.")
        report = Path(tmp, "evidence.json")
        with tempfile.NamedTemporaryFile(dir=DEST, delete=False) as out:
            out.write(report.read_bytes())
        result = DEST / ("evidence-" + scenario + ".json")
        Path(out.name).replace(result)
        print("Evidence:", result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("scenario", choices=["setup", "normal", "failure", "quorum", "conflict", "mismatch", "all"])
    args = parser.parse_args()
    if platform.system() != "Linux" or platform.machine() != "x86_64" or os.geteuid() == 0:
        raise SystemExit("Use a regular user on Linux x86-64.")
    if args.scenario == "setup":
        setup()
    else:
        run(args.scenario)
