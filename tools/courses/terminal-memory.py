"""F08 · list, iter, islice · Python 3.10+"""
from itertools import islice
from pathlib import Path
from tempfile import TemporaryDirectory
import tracemalloc


def measure(path, eager, limit):
    read = 0

    def values(file):
        nonlocal read
        for line in file:
            read += 1
            yield int(line)

    tracemalloc.start()
    try:
        with path.open(encoding="utf-8") as file:
            stream = values(file)
            if eager:
                stream = list(stream)
            sales = (v for v in stream if v > 0)
            result = list(islice(sales, limit))
        peak = tracemalloc.get_traced_memory()[1]
    finally:
        tracemalloc.stop()
    return result, read, peak


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        path = Path(folder) / "A.txt"
        for size in (1_000, 100_000):
            with path.open("w", encoding="utf-8") as output:
                for n in range(1, size + 1):
                    print(n if n % 3 == 0 else 0, file=output)
            for eager in (True, False):
                sample, count, peak = measure(path, eager, 2)
                print(size, "list" if eager else "iter", sample, count, peak)
