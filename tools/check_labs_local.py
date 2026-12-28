"""Opt-in Linux rehearsal. Reuse prepared binaries, never set up or publish."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from time import monotonic, time

ROOT = Path(__file__).resolve().parents[1]
FIELD = ROOT / "docs/field"


def run(work, folder, mode, dependencies):
    lab = "giro" if folder == "cluster" else "porto"
    cache = work / ".venv" / lab
    cache.mkdir(parents=True, exist_ok=True)
    for name in dependencies:
        source = ROOT / ".venv" / lab / name
        if not source.exists():
            raise SystemExit(f"Missing {source}. See the {lab} setup guide first.")
        (cache / name).symlink_to(source)
    print(f"Running {lab} · {mode}", flush=True)
    start = monotonic()
    # The launchers isolate the network and create fresh, temporary services.
    subprocess.run([sys.executable, "-I", "-B", FIELD / folder / "lab.py", mode],
                   cwd=work, check=True,
                   env={"HOME": str(work), "PATH": "/usr/bin:/usr/sbin:/bin", "LANG": "C.UTF-8"})
    result = json.loads((cache / f"evidence-{mode}.json").read_text())
    print(f"{lab} · {mode} · {monotonic()-start:.1f}s", flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--kvm", action="store_true", help="include the isolated K3s VM")
    parser.add_argument("--weekly", action="store_true", help="skip when a check passed in the last seven days")
    args = parser.parse_args()
    stamp = ROOT / ".venv" / ("labs-vm.ok" if args.kvm else "labs-data.ok")
    if args.weekly and stamp.is_file() and 0 <= time() - stamp.stat().st_mtime < 7*86400:
        print("Local lab check passed within the last seven days. No services started.")
        return
    if args.kvm and not os.access("/dev/kvm", os.R_OK | os.W_OK):
        raise SystemExit("No KVM. Use make labs-real for the data path.")
    with TemporaryDirectory(prefix="open-data-labs-") as name:
        work = Path(name)
        giro = run(work, "cluster", "all", ["python", "bin"])
        runs = {r["scenario"]: r for r in giro["runs"]}
        if (len(giro["runs"]) != 5 or
                {k:r["visible"] for k,r in runs.items()} !=
                dict(normal=2400, failure=2400, quorum=2400, conflict=1800, mismatch=1800)
                or runs["failure"]["pipeline"]["settlement"][0]["delivery"] != 2
                or runs["quorum"]["cluster"]["unconfirmed"] != [4]):
            raise SystemExit("Giro failed the replay or release check")
        porto = run(work, "porto", "all" if args.kvm else "data",
                    ["py", "downloads", "weed", "pyspark-4.1.1", "kafka_2.13-4.3.2"])
        if (porto["release"] != {"decision":"published", "visible":2400}
                or porto["bronze"]["next_offsets"] != [4, 2]
                or porto["airflow"]["bronze"] != 2 or porto["silver"]["executors"] != 2
                or porto["silver"]["rows"] != [["A7", 1200], ["B8", 1200]]):
            raise SystemExit("Porto failed the retry or reconciliation check")
        if args.kvm:
            kube = porto["verify"]["kubernetes"]
            if kube["accepted"] != 1 or kube["rejected"] != 1 or kube["sha256"] != porto["silver"]["sha256"]:
                raise SystemExit("K3s failed to verify the artifact")
        stamp.touch()
        print("Giro + Porto OK · " + ("K3s verified" if args.kvm else "no VM"))


if __name__ == "__main__":
    main()
