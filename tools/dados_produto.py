"""Build the bilingual P12 kit and exercise the same exports a learner downloads."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from dados_zips_en import english_guide
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

docs = Path(__file__).resolve().parents[1] / "docs"
folder = docs / "product"
source = {n: (folder / n).read_text(encoding="utf-8") for n in ("release.py", "README.md", "verify.py")}
script = r"""
const vm=require('node:vm'),fs=require('node:fs')
const names=['sql/files','ingest/data','ingest/engine','trust/engine','infra/data','arch/engine','product/lessons','product/engine']
const code=names.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {E,L}=vm.runInNewContext(code+'\n;({E:Capstone,L:ProductLessons})',{productKit:JSON.parse(fs.readFileSync(0,'utf8'))})
const sql={}
for(const name of ['metrics','compare'])sql[name+'.sql']=L.setup.replaceAll('CREATE VIEW','CREATE OR REPLACE VIEW')+'\n'+L[name]+'\n'
const p={...E.clean(),access:1,initial:1,notice:2,route:1,time:0,mode:1,method:0,ratings:[2,2,2,2]}
for(const act of E.actions)if(!E.advance(p,act))throw Error(act)
const record=E.evidence(p,Object.fromEntries(E.keys.map(k=>[k,'Internal verification'])))
console.log(JSON.stringify({sql,inputs:E.files(),record}))
"""
bundle = json.loads(subprocess.check_output(["node", "-e", script], cwd=docs,
                                          input=json.dumps(source).encode()))
source.update(bundle["sql"])
source["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
js = "// tools/dados_produto.py --write\nconst productKit = " + json.dumps(source, ensure_ascii=False) + "\n"
js += "const productGuideEN = " + json.dumps(english_guide(source["README.md"], "P12"), ensure_ascii=False) + "\n"
data = source | bundle["inputs"]
for name in ("orders.csv", "items.csv", "payments.csv", "events.jsonl", "runs.csv"):
    assert data[name] == (docs / "caso" / name).read_text(encoding="utf-8")
kit = folder / "P12.zip"
if "--write" in sys.argv:
    (folder / "data.js").write_text(js, encoding="utf-8")
    with ZipFile(kit, "w") as z:
        for name, value in data.items():
            z.writestr(ZipInfo(name), value.encode(), compress_type=ZIP_DEFLATED)
assert (folder / "data.js").read_text(encoding="utf-8") == js
with ZipFile(kit) as archive, tempfile.TemporaryDirectory() as tmp:
    assert {n: archive.read(n).decode() for n in archive.namelist()} == data
    archive.extractall(tmp)
    cmd = [sys.executable, "-B", "verify.py"]
    subprocess.run(cmd, cwd=tmp, check=True)
    record = bundle["record"]
    destination = Path(tmp) / "P12.json"
    destination.write_text(json.dumps(record))
    subprocess.run(cmd, cwd=tmp, check=True)
    record["scenario"]["decision"] = "approve"
    destination.write_text(json.dumps(record))
    assert subprocess.run(cmd, cwd=tmp, capture_output=True).returncode != 0
print("P12 ·", len(data), "files · reference and submission checks OK")
