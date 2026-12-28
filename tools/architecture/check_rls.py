"""Run the enrollment policy experiment in a new local, socket-only PostgreSQL cluster."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bindir", type=Path, help="directory of PostgreSQL server binaries")
    args = parser.parse_args()
    if os.geteuid() == 0:
        parser.error("Use an unprivileged local account.")
    bindir = args.bindir
    binaries = ("initdb", "pg_ctl", "psql")
    if not bindir:
        config = shutil.which("pg_config")
        candidates = []
        if config:
            candidates.append(Path(subprocess.check_output([config, "--bindir"], text=True).strip()))
        # Some Python distributions bundle only the PostgreSQL client.
        candidates.extend(sorted(Path("/usr/lib/postgresql").glob("[0-9]*/bin"), reverse=True))
        bindir = next((p for p in candidates if all((p / name).is_file() for name in binaries)), None)
        if not bindir:
            parser.error("Install PostgreSQL server binaries or specify --bindir.")
    bindir = bindir.resolve()
    for name in binaries:
        if not (bindir / name).is_file():
            parser.error(f"Missing {name} in {bindir}. Specify --bindir.")

    with tempfile.TemporaryDirectory(prefix="oda-rls-", dir="/tmp") as folder:
        data = Path(folder) / "pgdata"
        # No inherited service files, default database, passwords or cloud credentials.
        env = {"HOME": folder, "PATH": f"{bindir}:/usr/bin:/bin", "LC_ALL": "C"}

        def run(tool, *params):
            subprocess.run([bindir / tool, *params], env=env, cwd=folder, check=True)

        run("initdb", "--version")
        run("initdb", "-D", data, "-E", "UTF8", "--auth-local=peer", "--auth-host=reject",
            "--no-locale", "--no-instructions")
        options = f"-c listen_addresses='' -k {folder} -c opendata.fixture=synthetic"
        run("pg_ctl", "-D", data, "-l", Path(folder) / "server.log", "-o", options, "-w", "start")
        try:
            run("psql", "-X", "-w", "-h", folder, "-d", "postgres", "-v", "ON_ERROR_STOP=1",
                "-f", Path(__file__).resolve().with_name("enrollment.test.sql"))
        finally:
            run("pg_ctl", "-D", data, "-m", "fast", "-w", "stop")


if __name__ == "__main__":
    main()
