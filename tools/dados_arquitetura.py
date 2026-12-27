"""Build P11 from portal sources. Cross-check the second-by-second and closed-form models."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

docs = Path(__file__).resolve().parents[1] / "docs"
folder = docs / "arch"
script = r"""
const vm=require('node:vm'), fs=require('node:fs')
const names=['sql/files','ingest/data','ingest/engine','infra/data','arch/engine','arch/lessons']
const code=names.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const {E,L}=vm.runInNewContext(code+'\n;({E:Architecture,L:ArchLessons})')
const files=E.files()
for(const [query,source] of [['audit','events'],['rates','runs']]){
 files[query+'.sql']=L.sources[source].replace('CREATE VIEW','CREATE OR REPLACE VIEW')+'\n'+L[query]+'\n'
}
for(const currency of ['BRL','USD']){
 const file=currency==='USD'?'contract-usd.sql':'contract.sql'
 files[file]=L.sources.payments.replace('CREATE VIEW','CREATE OR REPLACE VIEW')+'\n'+L.contractFor(currency)+'\n'
}
const cases=[]
for(const design of [0,1])for(const speed of [0,1,2])for(const freq of [0,1,2])for(const outage of [0,240,480]){
 const d=E.estimate(design,speed,freq,outage)
 cases.push([d,E.peak(d.events_per_s,outage).points])
}
const examples=[]
for(const choice of [0,1]){
 const p={...E.init(),speed:[1,1],freq:[0,1],loss:choice,choice,policy:1,book:2,restore:1,owner:1,buffer:2}
 for(const action of ['cut','isolate','connect','repeat','correct','reconcile']){
  if(!E.incident(p,action))throw Error(action)
 }
 examples.push([E.evidence(p,'Internal test'),E.chart(p)])
}
console.log(JSON.stringify({files,cases,examples}))
"""
bundle = json.loads(subprocess.check_output(["node", "-e", script], cwd=docs))
files = bundle["files"]
for name in ("events.jsonl", "payments.csv", "runs.csv"):
    assert files[name] == (docs / "caso" / name).read_text(encoding="utf-8")
for name in ("README.md", "review.py", "recovery_lab.py"):
    files[name] = (folder / name).read_text(encoding="utf-8")
kit = folder / "P11.zip"
files["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
if "--write" in sys.argv:
    with ZipFile(kit, "w") as archive:
        for name, content in files.items():
            archive.writestr(ZipInfo(name), content.encode(), compress_type=ZIP_DEFLATED)
with ZipFile(kit) as archive, tempfile.TemporaryDirectory() as tmp:
    assert {n: archive.read(n).decode() for n in archive.namelist()} == files
    archive.extractall(tmp)
    sys.dont_write_bytecode = True
    sys.path.insert(0, tmp)
    from review import simulate, isclose

    for row, series in bundle["cases"]:
        metrics, expected = simulate(row["design"], row["events_per_s"], row["poll_s"], row["disconnect_s"])
        assert expected == series
        assert all(isclose(row[k], v, abs_tol=1e-8) for k, v in metrics.items())
    for seq in range(4, 9):
        subprocess.run([sys.executable, "-B", "recovery_lab.py", "--crash", str(seq)],
                       cwd=tmp, stdout=subprocess.DEVNULL, check=True)
    cmd = [sys.executable, "-B", "review.py", "P11.json", "P11.csv"]
    for doc, csv in bundle["examples"]:
        (Path(tmp) / "P11.json").write_text(json.dumps(doc))
        (Path(tmp) / "P11.csv").write_text(csv)
        subprocess.run(cmd, cwd=tmp, stdout=subprocess.DEVNULL, check=True)
        doc["incident"]["buffer_events"] = 50000
        (Path(tmp) / "P11.json").write_text(json.dumps(doc))
        assert subprocess.run(cmd, cwd=tmp, capture_output=True).returncode != 0
print("P11 ·", len(files), "files · 54 capacity cases · 5 rollbacks · both designs OK")
