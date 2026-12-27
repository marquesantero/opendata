"""Build and verify the standalone P09 kit from the browser fixtures."""
import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

folder = Path(__file__).resolve().parents[1] / "docs/security"
script = r"""
const {readFileSync}=require('node:fs'), vm=require('node:vm')
const code=['sql/files.js','aulas/dados.js','security/engine.js','security/lessons.js'].map(f=>readFileSync(f,'utf8')).join('\n')
const {files,l,network,hold}=vm.runInNewContext(code+'\n;({files:Safeguards.files(),l:SecurityLessons,network:Safeguards.external("network"),hold:Safeguards.external("hold")})')
const lineage=l.make(0)[3][3]
const sql=(setup,query)=>setup.replace(/^CREATE /,'CREATE OR REPLACE ')+'\n'+query+'\n'
console.log(JSON.stringify({...files,'metric.sql':sql(l.setup,l.metric),'groups.sql':sql(l.setup,l.safe),
 'audit.sql':sql(l.auditSetup,l.audit),'lineage.sql':sql(lineage.extra,lineage.solution),
 'network-example.csv':network,'withheld-example.csv':hold}))
"""
data = json.loads(subprocess.check_output(["node", "-e", script], cwd=folder.parent))
for name in ("README.md", "review.py"):
    data[name] = (folder / name).read_text(encoding="utf-8")
assert data["orders.csv"] == (folder.parent / "caso/orders.csv").read_text(encoding="utf-8")
kit = folder / "P09.zip"
data["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
if "--write" in sys.argv:
    with ZipFile(kit, "w") as archive:
        for name, value in data.items():
            archive.writestr(ZipInfo(name), value.encode(), compress_type=ZIP_DEFLATED)
with ZipFile(kit) as archive:
    assert {n: archive.read(n).decode() for n in archive.namelist()} == data
print("P09 ·", len(data), "files OK")
