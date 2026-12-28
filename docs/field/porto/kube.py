"""Air-gapped single-node K3s. Keep all kubeconfig data on a temporary disk overlay."""

import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tarfile
import tempfile

HERE = Path(__file__).resolve().parent
sha = lambda b: hashlib.sha256(b).hexdigest()


def container(archive, output):
    layer = gzip.decompress(archive.read_bytes())
    config = json.dumps(
        {
            "architecture": "amd64",
            "os": "linux",
            "config": {"Env": ["PATH=/usr/bin:/bin"]},
            "rootfs": {"type": "layers", "diff_ids": ["sha256:" + sha(layer)]},
        }
    ).encode()
    name = sha(config) + ".json"
    manifest = [
        {
            "Config": name,
            "RepoTags": ["localhost/porto/check:1"],
            "Layers": ["layer.tar"],
        }
    ]
    with tarfile.open(output, "w") as tar:
        for key, data in [
            (name, config),
            ("manifest.json", json.dumps(manifest).encode()),
            ("layer.tar", layer),
        ]:
            member = tarfile.TarInfo(key)
            member.size = len(data)
            tar.addfile(member, io.BytesIO(data))


def run(data, filename="batch.parquet", federated=False):
    if filename not in {"bank.csv", "batch.parquet"}:
        raise ValueError("Unexpected payload")
    if {n for _, n in socket.if_nameindex()} != {"lo"} or not (0 < len(data) <= 524288):
        raise RuntimeError("K3s requires the isolated launcher and a small batch")
    cache = Path(os.environ["PORTO_CACHE"]) / "downloads"
    with tempfile.TemporaryDirectory(prefix="vm-", dir=Path(os.environ["HOME"])) as tmp:
        vm = Path(tmp)
        seed = vm / "seed"
        seed.mkdir()
        for name in ("k3s", "k3s-airgap-images-amd64.tar.zst"):
            (seed / name).symlink_to(cache / name)
        for name in ("guest.sh", "job.yaml"):
            shutil.copy(HERE / name, seed / name)
        if federated:
            import identity

            identity.prepare(seed)
        (seed / "porto-seed").touch()
        container(cache / "alpine.tgz", seed / "image.tar")
        (seed / filename).write_bytes(data)
        for mode, digest in [("good", sha(data)), ("bad", sha(data + b"!"))]:
            (seed / (mode + ".sha256")).write_text(digest + "  " + filename + "\n")
        (seed / "meta-data").write_text(
            "instance-id: porto-local\nlocal-hostname: porto-node\n"
        )
        (seed / "user-data").write_text("""#!/bin/sh
mkdir -p /mnt/porto
mount -o ro /dev/sr0 /mnt/porto
exec /bin/bash /mnt/porto/guest.sh
""")

        def cmd(args, timeout=50):
            subprocess.run(
                args, cwd=vm, check=True, timeout=timeout, stdout=subprocess.DEVNULL
            )

        cmd(
            [
                "genisoimage",
                "-quiet",
                "-follow-links",
                "-output",
                "seed.iso",
                "-volid",
                "cidata",
                "-joliet",
                "-rock",
                "seed",
            ]
        )
        cmd(
            [
                "qemu-img",
                "create",
                "-f",
                "qcow2",
                "-F",
                "qcow2",
                "-b",
                cache / "debian.qcow2",
                "node.qcow2",
                "10G",
            ]
        )
        try:
            cmd(
                [
                    "qemu-system-x86_64",
                    "-accel",
                    "kvm",
                    "-cpu",
                    "host",
                    "-smp",
                    "3",
                    "-m",
                    "4096",
                    "-display",
                    "none",
                    "-no-reboot",
                    "-monitor",
                    "none",
                    "-serial",
                    "file:boot.log",
                    "-serial",
                    "file:console.log",
                    "-nic",
                    "user,model=virtio-net-pci,restrict=on",
                    "-drive",
                    "if=virtio,format=qcow2,file=node.qcow2",
                    "-cdrom",
                    "seed.iso",
                ],
                timeout=340,
            )
        finally:
            lines = (
                (vm / "console.log").read_text(errors="replace").splitlines()
                if (vm / "console.log").exists()
                else []
            )
            for line in lines:
                if line.startswith(("PORTO_", "FILE_", "job.batch/", "porto-node ")):
                    print(line, flush=True)
        if "PORTO_VM_OK " + sha(data) not in lines:
            raise RuntimeError("Kubernetes did not confirm both checks")
        result = {"node_count": 1, "rejected": 1, "accepted": 1, "sha256": sha(data)}
        if federated:
            statuses = {}
            for line in lines:
                if line.startswith("PORTO_ACCESS "):
                    _, user, action, status = line.split()
                    statuses[user + "_" + action] = int(status)
            if statuses != {
                "reader_read": 200,
                "reader_list": 403,
                "visitor_read": 403,
                "other-app_read": 401,
            }:
                raise RuntimeError("Missing OIDC decisions")
            result["access"] = statuses
        return result
