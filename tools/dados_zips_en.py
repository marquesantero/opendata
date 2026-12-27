"""Build and check the English downloads using the same datasets as the bilingual kits."""
from pathlib import Path
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

FOLDERS = ("delivery", "trust", "security", "infra", "arch", "product")


def english_guide(text, project):
    # Each bilingual guide ends with a self-contained English edition.
    heading = "\n# " + project + " · "
    assert text.count(heading) == 1, f"{project}: missing or ambiguous English heading"
    return text[text.index(heading) + 1:]


def build(write):
    root = Path(__file__).resolve().parents[1] / "docs"
    for index, folder in enumerate(FOLDERS, 7):
        project = f"P{index:02}"
        source = root / folder / (project + ".zip")
        target = source.parent / "en" / source.name
        with ZipFile(source) as archive:
            files = {key: archive.read(key) for key in archive.namelist()}
        guide = english_guide(files["README.md"].decode(), project)
        files["README.md"] = guide.encode()
        if write:
            target.parent.mkdir(exist_ok=True)
            with ZipFile(target, "w") as archive:
                for key, content in files.items():
                    archive.writestr(ZipInfo(key), content, compress_type=ZIP_DEFLATED)
        with ZipFile(target) as archive:
            assert {key: archive.read(key) for key in archive.namelist()} == files, project
        print(project, "· English download OK")


if __name__ == "__main__":
    build("--write" in sys.argv)
