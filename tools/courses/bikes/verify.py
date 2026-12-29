"""P12 · acceptance checks / critérios de aceite."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from network import apply, audit, publish, read

a, b = "2026-05-01", "2026-05-02"
with TemporaryDirectory() as tmp:
    path = Path(tmp)/"incremental"
    manifest = path/"current.json"
    full = Path(tmp)/"full"
    assert publish(path, 2) == [a, b]
    original = manifest.read_bytes()
    before = json.loads(original)
    assert before["rejects"] == [[b, "7", 0, "ORPHAN"]]
    assert audit(read(path)) == [(a, 3, 5, 3, 2), (b, 3, 4, 2, 2)]
    try:
        publish(path, 3, interrupt=True)
    except InterruptedError:
        assert manifest.read_bytes() == original
        assert len(list(path.glob("*.parquet"))) == 3
    else:
        raise AssertionError("interrupt")
    assert publish(path, 3) == [a]
    after = json.loads(manifest.read_bytes())
    assert before["files"][b] == after["files"][b]
    assert before["files"][a] != after["files"][a]
    assert publish(path, 4) == []
    assert json.loads(manifest.read_bytes())["files"] == after["files"]
    assert publish(path, 4) == []
    assert publish(full, 4) == [a, b]
    rows = read(path)
    assert rows == read(full)
    assert audit(rows) == [(a, 3, 6, 2, 2), (b, 3, 4, 2, 2)]
    assert rows[0]["coverage"] == 1 and rows[0]["zeros"] == 1
    assert rows[1]["gaps"] == "08:15-08:45"
    assert rows[2]["gaps"] == "08:00-09:00"
    try:
        apply({}, [[a, "B", 0, 2, 1], [a, "B", 0, 2, 0]], ["B"], [])
    except ValueError as error:
        assert str(error) == "conflicting revision"
    else:
        raise AssertionError("conflict")
    print("P12 · OK", audit(rows))
