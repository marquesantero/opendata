"""Gera a cópia do laboratório para o navegador e o kit do projeto P07."""
import json
from pathlib import Path
from dados_zips_en import english_guide
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

docs = Path(__file__).resolve().parents[1] / "docs"
folder = docs / "delivery"
files = {name: (folder / name).read_text(encoding="utf8")
         for name in ("job.py", "params.json", "test_job.py", "README.md", "Dockerfile", "main.tf")}
src = "// tools/dados_entrega.py --write\nconst jobFiles = " + json.dumps(files, ensure_ascii=False, indent=2) + "\n"
src += "const jobGuideEN = " + json.dumps(english_guide(files["README.md"], "P07"), ensure_ascii=False) + "\n"
files["events.jsonl"] = (docs / "caso/events.jsonl").read_text()
files["ingest.py"] = (docs / "ingest/pipeline.py").read_text()
files[".dockerignore"] = "*\n!job.py\n!ingest.py\n!Dockerfile\n"
files["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
if "--write" in sys.argv:
    (folder / "data.js").write_text(src, encoding="utf8")
    with ZipFile(folder / "P07.zip", "w") as z:
        for name, content in files.items():
            z.writestr(ZipInfo(name), content.encode(), compress_type=ZIP_DEFLATED)
assert (folder / "data.js").read_text(encoding="utf8") == src
with ZipFile(folder / "P07.zip") as z:
    assert {n: z.read(n).decode() for n in z.namelist()} == files
print("P07 ·", len(files), "files OK")
