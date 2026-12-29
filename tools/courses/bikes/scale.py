"""D09 · synthetic data / dados sintéticos."""
import argparse
from itertools import islice
import platform
from pathlib import Path
import sys
import time
import tracemalloc
from tempfile import TemporaryDirectory


def measure(path, size, budget):
    total = count = 0
    start = time.perf_counter()
    tracemalloc.start()
    try:
        with path.open("rb") as stream:
            while batch := list(islice(stream, size)):
                for line in batch:
                    if line.strip():
                        total += int(line)
                        count += 1
                if tracemalloc.get_traced_memory()[1] > budget:
                    raise MemoryError("budget")
        peak = tracemalloc.get_traced_memory()[1]
    finally:
        tracemalloc.stop()
    print(dict(batch=size, bytes=path.stat().st_size, peak=peak, seconds=time.perf_counter()-start,
               mean=total/count if count else None))
    return total, count


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--rows", type=int, default=10003)
    parser.add_argument("--budget", type=int, default=1000000)
    args = parser.parse_args()
    if not 1 <= args.rows <= 5000000 or args.budget < 1:
        parser.error("1 <= rows <= 5000000, budget > 0")
    print(platform.system(), platform.machine(), sys.version.split()[0], args.rows)
    with TemporaryDirectory() as directory:
        path = Path(directory)/"stock.txt"
        with path.open("wb") as out:
            for i in range(args.rows):
                out.write((str(i % 8)+"\n").encode() if i % 13 else b"\n")
        first = measure(path, 17, args.budget)
        second = measure(path, 1024, args.budget)
        assert first == second
