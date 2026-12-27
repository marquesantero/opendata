"""Gerador das entradas da área 05. Use --write para atualizar o pacote."""
from pathlib import Path
import json
import sys

docs = Path(__file__).resolve().parents[1] / "docs"
data = {"events.jsonl": (docs / "caso/events.jsonl").read_bytes().decode(),
        "ingest.py": (docs / "ingest/pipeline.py").read_text(encoding="utf8")}
for name in ("A", "B"):
    data[name + ".jsonl"] = "".join(
        line for line in data["events.jsonl"].splitlines(True)
        if json.loads(line)["batch"] == name)
assert data["A.jsonl"] + data["B.jsonl"] == data["events.jsonl"]
dest = docs / "ingest/data.js"
source = "// tools/dados_ingestao.py --write\nconst ingestFiles = " + json.dumps(data, ensure_ascii=False, indent=2) + "\n"
if "--write" in sys.argv:
    dest.write_text(source, encoding="utf8")
assert dest.read_text(encoding="utf8") == source
print("A / B", *(len(data[x + ".jsonl"].encode()) for x in "AB"), "bytes")

