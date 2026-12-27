"""Farol · Python 3.10+ · python3 suite.py [candidate.csv]"""
import csv
import io
import json
import re
import sys
from datetime import date
from decimal import Decimal
from pathlib import Path

FIELDS = ["event_id", "order_id", "posted_on", "amount_brl"]


def read_csv(text):
    rows = {}
    issues = []
    reader = csv.reader(io.StringIO(text.lstrip("\ufeff")), strict=True)
    try:
        if next(reader, None) != FIELDS:
            return {}, [["-", "schema"]]
        for record in reader:
            line = str(reader.line_num)
            if len(record) != 4:
                issues.append([line, "columns"])
                continue
            key, order, day, amount = record
            if not re.fullmatch(r"E[0-9]{2,12}", key):
                issues.append([line, "invalid_id"])
                continue
            if key in rows:
                issues.append([key, "duplicate"])
                continue
            try:
                if date.fromisoformat(day).isoformat() != day:
                    raise ValueError()
            except ValueError:
                issues.append([key, "invalid_date"])
                continue
            if not re.fullmatch(r"-?[0-9]{1,12}(?:\.[0-9]{1,2})?", amount):
                issues.append([key, "invalid_amount"])
                continue
            rows[key] = (order, day, int(Decimal(amount) * 100))
    except csv.Error:
        issues.append([str(reader.line_num), "invalid_csv"])
    return rows, issues


def audit(reference, candidate, late=False):
    expected, errors = read_csv(reference)
    if errors or not expected:
        raise ValueError("invalid reference")
    if candidate is None:
        return {"action": "block", "issues": [["-", "missing_file"]], "late": late}
    rows, issues = read_csv(candidate)
    if not issues and not rows:
        issues.append(["-", "empty"])
    if not issues:
        for key in sorted(expected.keys() | rows.keys()):
            if key not in rows:
                issues.append([key, "missing"])
            elif key not in expected:
                issues.append([key, "unexpected"])
            else:
                for col, label in enumerate(("order", "date", "amount")):
                    if expected[key][col] != rows[key][col]:
                        issues.append([key, label])
    return {"action": "block" if issues else "release", "issues": issues, "late": late}


def cases(reference):
    data = list(csv.reader(io.StringIO(reference)))
    def change(edits):
        copy = [row[:] for row in data]
        for row, col, value in edits:
            copy[row][col] = value
        buf = io.StringIO()
        csv.writer(buf, lineterminator="\n").writerows(copy)
        return buf.getvalue()

    return {
        "clean": reference,
        "offset": change([(1, 3, "130"), (2, 3, "70")]),
        "swap": change([(2, 0, "E99")]),
        "duplicate": change([(2, 0, "E01")]),
        "wrong_order": change([(1, 1, "1002")]),
        "wrong_date": change([(1, 2, "2026-01-31")]),
        "absent": None,
        "empty": change([]).splitlines()[0] + "\n",
        "late": reference,
        "revised": change([(1, 3, "120.00"), (2, 3, "80.00")]),
    }


def exercise():
    reference = Path("payments.csv").read_text(encoding="utf-8")
    return {name: audit(reference, text, late=name == "late")
            for name, text in cases(reference).items()}


if __name__ == "__main__":
    if len(sys.argv) == 1:
        results = exercise()
        for scenario, report in results.items():
            print(scenario, report)
        assert [k for k, r in results.items() if r["action"] == "release"] == [
            "clean", "late", "revised"]
        assert results["offset"]["issues"] == [["E01", "amount"], ["E02", "amount"]]
        assert results["late"]["late"]
    else:
        path = Path(sys.argv[1])
        report = audit(Path("payments.csv").read_text(encoding="utf-8"),
                       path.read_text(encoding="utf-8") if path.is_file() else None)
        print(json.dumps(report, indent=2))
        sys.exit(int(report["action"] == "block"))
