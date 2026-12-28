"""Porto. Installation fetches public assets. Every run starts in an empty local network."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import shutil
import signal
import subprocess
import sys
import tarfile
import tempfile

HERE = Path(__file__).resolve().parent
CACHE = Path.cwd() / ".venv/porto"
DOWNLOADS = CACHE / "downloads"
ARTIFACTS = json.loads((HERE / "artifacts.json").read_text())
DATA = ["kafka.tgz", "spark.tgz", "weed.tgz"]
VM = ["k3s", "k3s-airgap-images-amd64.tar.zst", "alpine.tgz", "debian.qcow2"]
JAVA = Path("/usr/lib/jvm/java-17-openjdk-amd64")
SPARK = CACHE / "pyspark-4.1.1/deps"
PYTHON = CACHE / "py/bin/python"


def verified(path, expected):
    if not path.is_file():
        return False
    with path.open("rb") as source:
        return (
            hashlib.file_digest(
                source, "sha512" if len(expected) == 128 else "sha256"
            ).hexdigest()
            == expected
        )


def download(name):
    path = DOWNLOADS / name
    url, digest = ARTIFACTS[name]
    if verified(path, digest):
        return
    print("Downloading", name, flush=True)
    part = DOWNLOADS / (name + ".part")
    for _ in range(3):
        if (
            subprocess.run(
                [
                    "curl",
                    "-q",
                    "-fsSL",
                    "--proto",
                    "=https",
                    "-C",
                    "-",
                    "--max-time",
                    "900",
                    "-o",
                    part,
                    url,
                ]
            ).returncode
            == 0
        ):
            break
    if not verified(part, digest):
        raise SystemExit("Incomplete or invalid download: " + name)
    part.replace(path)


def setup(targets):
    DOWNLOADS.mkdir(mode=0o700, parents=True, exist_ok=True)
    for name in targets:
        download(name)
    if "spark.tgz" not in targets:
        return
    for name in DATA:
        with tarfile.open(DOWNLOADS / name) as archive:
            archive.extractall(CACHE, filter="data")
    link = SPARK / "python/lib"
    link.parent.mkdir(exist_ok=True)
    if not link.exists():
        link.symlink_to("../../lib", target_is_directory=True)
    if not PYTHON.exists():
        subprocess.run(
            ["uv", "--no-config", "venv", "--python", "3.12", CACHE / "py"], check=True
        )
    subprocess.run(
        [
            "uv",
            "--no-config",
            "pip",
            "install",
            "--python",
            PYTHON,
            "--require-hashes",
            "--only-binary",
            ":all:",
            "-r",
            HERE / "requirements.lock",
        ],
        check=True,
    )
    print("Ready · no servers started")


def run(mode, targets):
    for name in targets:
        if not verified(DOWNLOADS / name, ARTIFACTS[name][1]):
            raise SystemExit("Missing or invalid " + name + ". Run setup first.")
    if "k3s" in targets:
        if not os.access("/dev/kvm", os.R_OK | os.W_OK) or not all(
            shutil.which(t) for t in ["qemu-system-x86_64", "qemu-img", "genisoimage"]
        ):
            raise SystemExit(
                "KVM, QEMU and genisoimage required. Try data for the path without the VM."
            )
    pg = next(
        (
            f"/usr/lib/postgresql/{v}/bin"
            for v in (18, 17, 16)
            if Path(f"/usr/lib/postgresql/{v}/bin/postgres").is_file()
        ),
        "",
    )
    if mode == "identity" and not PYTHON.exists():
        raise SystemExit("Run setup first for the OIDC fixture.")
    if mode not in ("kube", "identity") and (
        not PYTHON.exists() or not pg or not JAVA.exists()
    ):
        raise SystemExit("Check setup, JDK 17 and PostgreSQL server binaries.")
    with tempfile.TemporaryDirectory(prefix="porto-", dir="/tmp") as work:
        env = dict(
            PATH="/usr/bin:/usr/sbin:/bin",
            HOME=work,
            TMPDIR=work,
            LANG="C.UTF-8",
            TZ="UTC",
            PORTO_CACHE=str(CACHE),
            PORTO_PG=pg,
            JAVA_HOME=str(JAVA),
            SPARK_HOME=str(SPARK),
            AWS_EC2_METADATA_DISABLED="true",
            NO_PROXY="*",
            PYTHONDONTWRITEBYTECODE="1",
        )
        interpreter = sys.executable if mode == "kube" else PYTHON
        args = [
            "unshare",
            "-Unupf",
            "--kill-child",
            "--mount-proc",
            "--map-current-user",
            "--keep-caps",
            "sh",
            "-ec",
            'ip link set lo up; hostname localhost; exec "$@"',
            "sh",
            interpreter,
            "-I",
            "-B",
            HERE / "sandbox.py",
            mode,
        ]
        proc = subprocess.Popen(args, cwd=work, env=env, start_new_session=True)
        signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
        try:
            code = proc.wait(timeout=800)
        finally:
            try:
                os.killpg(proc.pid, signal.SIGTERM)
                proc.wait(timeout=15)
            except ProcessLookupError:
                pass
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
                proc.wait()
        if code:
            raise SystemExit("Porto failed. No release or external fallback.")
        proof = Path(work) / "report.json"
        with tempfile.NamedTemporaryFile(dir=CACHE, delete=False) as output:
            output.write(proof.read_bytes())
        dest = CACHE / ("evidence-" + mode + ".json")
        Path(output.name).replace(dest)
        print("Evidence:", dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "mode",
        choices=[
            "setup",
            "setup-data",
            "setup-kube",
            "data",
            "kube",
            "all",
            "mismatch",
            "incident",
            "identity",
            "continuous",
            "recovery",
        ],
    )
    mode = parser.parse_args().mode
    if (
        platform.system() != "Linux"
        or platform.machine() != "x86_64"
        or not os.geteuid()
        or sys.version_info < (3, 11)
    ):
        raise SystemExit("Use Python 3.11+ as a regular user on Linux x86-64.")
    targets = (
        VM
        if mode.endswith("kube") or mode == "identity"
        else DATA
        if mode.endswith("data")
        or mode in ("mismatch", "incident", "continuous", "recovery")
        else DATA + VM
    )
    if mode.startswith("setup"):
        setup(targets)
    else:
        run(mode, targets)
