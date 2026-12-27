"""Sincroniza a suíte local com a versão executada no navegador."""
import json
from pathlib import Path
import sys

folder = Path(__file__).resolve().parents[1] / "docs/trust"
source = (folder / "suite.py").read_text(encoding="utf-8")
js = "// tools/dados_qualidade.py --write\nconst qualitySuite = " + json.dumps(source, ensure_ascii=False) + "\n"
path = folder / "data.js"
if "--write" in sys.argv:
    path.write_text(js, encoding="utf-8")
assert path.read_text(encoding="utf-8") == js
print("P08 · suite.py OK")

import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

script = """
const {readFileSync}=require('node:fs')
const vm=require('node:vm')
const run=files=>vm.runInNewContext(files.map(f=>readFileSync(f,'utf8')).join('\\n')+
  '\\n;({files:Quality.files(),sql:QualityLessons.auditSetup+"\\\\n"+QualityLessons.make(0)[6][0].solution})')
const {files,sql}=run(['sql/files.js','trust/data.js','trust/engine.js','trust/lessons.js'])
console.log(JSON.stringify({...files,'audit.sql':sql+'\\n'}))
"""
data = json.loads(subprocess.check_output(["node", "-e", script], cwd=folder.parent))
data["README.md"] = (folder / "README.md").read_text(encoding="utf-8")
data["costs.csv"] = ("control,fixed_cost,misses,loss_per_miss,false_alarms,review_cost\n"
                     "A,100,8,80,0,20\nB,400,2,80,0,20\nB_with_reviews,400,2,80,10,20\n")
assert data["payments.csv"] == (folder.parent / "caso/payments.csv").read_text()
data["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
if "--write" in sys.argv:
    with ZipFile(folder / "P08.zip", "w") as z:
        for name, content in data.items():
            z.writestr(ZipInfo(name), content.encode(), compress_type=ZIP_DEFLATED)
with ZipFile(folder / "P08.zip") as z:
    assert {n: z.read(n).decode() for n in z.namelist()} == data
print("P08 ·", len(data), "files OK")
