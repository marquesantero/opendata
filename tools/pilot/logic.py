"""Prepare a disposable guest build, prompt cards and a private observer desk."""
from html import escape
import io
import json
from pathlib import Path
import shutil
import subprocess
import tarfile


def prepare(student, observer, rev, git):
    source = student.parent / "source"
    snapshot = git("archive", rev, "LICENSE", "docs", "library", "courses", "framework", "tools/courses", "tools/pilot")
    with tarfile.open(fileobj=io.BytesIO(snapshot)) as archive:
        for item in archive:
            if item.isdir():
                continue
            name = Path(item.name)
            if not item.isfile() or name.is_absolute() or ".." in name.parts:
                raise ValueError("Unexpected snapshot entry")
            target = source / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(archive.extractfile(item).read())
    subprocess.run(["node", "tools/courses/build.mjs", student, "--rehearsal"], cwd=source, check=True)
    course = json.loads((source / "courses/logic/2026.12/course.json").read_text())
    pilot = source / "tools/pilot"
    observer.mkdir()
    for file in ["index.html", "desk.mjs", "records.mjs", "desk.css"]:
        shutil.copyfile(pilot / "logic" / file, observer / file)
    for folder in (student, observer):
        shutil.copyfile(pilot / "pilot.css", folder / "pilot.css")
    tasks = json.loads((pilot / "logic/tasks.json").read_text())
    for task in tasks:
        for lang, title in [("pt", "Sua vez"), ("en", "Your turn")]:
            for suffix, prompt in [("", task), ("-next", task.get("change"))]:
                if not prompt:
                    continue
                # Each card contains only one prompt. Never include the key or next input.
                card = f"""<!doctype html><html lang="{lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Open Data</title><link rel="stylesheet" href="pilot.css">
<main class="page exercise"><header><strong>Open Data</strong></header>
<h1>{title}</h1><blockquote>{escape(prompt[lang])}</blockquote></main></html>"""
                (student / f"{lang}-{task['id']}{suffix}.html").write_text(card)
    config = dict(units=course["units"], tasks=tasks, minutes=course["minutes"])
    (observer / "plan.js").write_text("const plan=" + json.dumps(config))
    return course["edition"]
