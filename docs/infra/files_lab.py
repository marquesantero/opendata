"""P10 · Local CSV experiment. Only uses a temporary directory and synthetic data."""
import argparse
import csv
import tempfile
from pathlib import Path
from time import perf_counter_ns


def prepare(folder, rows_per_day):
    groups = {"small": 120, "merged": 12, "by_day": 12}
    for layout, count in groups.items():
        target = folder / layout
        target.mkdir()
        for index in range(count):
            days = [index + 1] if layout == "by_day" else range(1, 13)
            with (target / f"{index+1:02d}.csv").open("w", encoding="ascii", newline="") as f:
                writer = csv.writer(f, lineterminator="\n")
                writer.writerow(["day", "order_id", "amount_cents"])
                for day in days:
                    offsets = (range(rows_per_day) if layout == "by_day"
                               else range(index, rows_per_day, count))
                    for offset in offsets:
                        order = (day - 1) * rows_per_day + offset
                        writer.writerow([day, order, 100 + order % 700])


def scan(folder, layout, days):
    start = perf_counter_ns()
    paths = sorted((folder / layout).glob("*.csv"))
    if layout == "by_day":
        paths = [p for p in paths if int(p.stem) <= days]
    found, byte_count = [], 0
    for path in paths:
        with path.open("rb") as stream:
            payload = stream.read()
        byte_count += len(payload)
        for fields in csv.reader(payload.decode("ascii").splitlines()[1:]):
            if int(fields[0]) <= days:
                found.append(tuple(map(int, fields)))
    elapsed = (perf_counter_ns() - start) / 1e6
    return sorted(found), len(paths), byte_count, elapsed


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--days", type=int, choices=range(1, 13), default=1)
    parser.add_argument("--rounds", type=int, choices=range(1, 13), default=3)
    args = parser.parse_args()
    rows = 1200
    expected = [(i // rows + 1, i, 100 + i % 700) for i in range(args.days * rows)]
    layouts = ["small", "merged", "by_day"]
    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        prepare(folder, rows)
        print("round,layout,files,application_bytes,rows,scan_ms")
        for turn in range(args.rounds):
            for layout in layouts:
                result, opened, byte_count, ms = scan(folder, layout, args.days)
                if result != expected:
                    raise ValueError(f"Contents differ: {layout}")
                print(f"{turn+1},{layout},{opened},{byte_count},{len(result)},{ms:.3f}")
            layouts = layouts[1:] + layouts[:1]


if __name__ == "__main__":
    main()
