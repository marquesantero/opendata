"""Regenerate P10 directly from the browser exercises and verify exported values."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

folder = Path(__file__).resolve().parents[1] / "docs/infra"
csv = (folder.parent / "caso/runs.csv").read_text(encoding="utf-8")
source = "const cloudRuns = " + json.dumps(csv) + "\n"
if "--write" in sys.argv:
    (folder / "data.js").write_text(source, encoding="utf-8")
assert (folder / "data.js").read_text(encoding="utf-8") == source
script = r"""
const {readFileSync}=require('node:fs'),vm=require('node:vm')
const code=['data','engine','lessons'].map(f=>readFileSync(f+'.js','utf8')).join('\n')
const {C,L}=vm.runInNewContext(code+'\n;({C:CloudLab,L:CloudLessons})')
const entries=C.files()
for(const name of ['costs','diff','deadlines']){
 const base=name==='diff'?L.sample:L.setup
 entries[name+'.sql']=base.replace('CREATE VIEW','CREATE OR REPLACE VIEW')+'\n'+L[name]+'\n'
}
const p={answers:['A','B','B','none'],check:1,experiment:1}
console.log(JSON.stringify({entries,report:C.report(),review:C.brief(p,'Test')}))
"""
bundle = json.loads(subprocess.check_output(["node", "-e", script], cwd=folder))
data = bundle["entries"]
for name in ("README.md", "review.py", "files_lab.py"):
    data[name] = (folder / name).read_text(encoding="utf-8")
kit = folder / "P10.zip"
data["LICENSE"] = (folder.parents[1] / "LICENSE").read_text(encoding="utf-8")
if "--write" in sys.argv:
    with ZipFile(kit, "w") as archive:
        for name, content in data.items():
            archive.writestr(ZipInfo(name), content.encode(), compress_type=ZIP_DEFLATED)
with ZipFile(kit) as archive, tempfile.TemporaryDirectory() as temp:
    assert {n: archive.read(n).decode() for n in archive.namelist()} == data
    archive.extractall(temp)
    (Path(temp) / "P10-runs.csv").write_text(bundle["report"])
    (Path(temp) / "P10-review.json").write_text(json.dumps(bundle["review"]))
    cmd = [sys.executable, "review.py", "P10-runs.csv", "P10-review.json"]
    subprocess.run(cmd, cwd=temp, check=True, stdout=subprocess.DEVNULL)
    bundle["review"]["recommendations"][3]["selection"] = "B"
    (Path(temp) / "P10-review.json").write_text(json.dumps(bundle["review"]))
    assert subprocess.run(cmd, cwd=temp, capture_output=True).returncode != 0
print("P10 ·", len(data), "files · 12 costs · positive and negative checks OK")
