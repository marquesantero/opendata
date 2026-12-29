"""D03 · local API / API local."""
from pathlib import Path
import json
from tempfile import TemporaryDirectory

PAGES = [["a", "b"], ["b", "c"], ["c", "d"]]


def collect(path, budget, pages=PAGES):
    state = json.loads(path.read_text()) if path.exists() else {"cursor": 0, "ids": []}
    for page in pages[state["cursor"]:state["cursor"]+budget]:
        state["ids"] = sorted(set(state["ids"]).union(page))
        state["cursor"] += 1
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(state), encoding="utf-8")
        tmp.replace(path)
    return state


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        root = Path(folder)
        saved = root / "state.json"
        print(collect(saved, 2))
        assert json.loads(saved.read_text())["cursor"] == 2
        resumed = collect(saved, 3)
        print(resumed)
        assert resumed == collect(root / "full.json", 3)
        replay = collect(saved, 1, PAGES + [PAGES[-1]])
        print(replay)
        assert resumed["ids"] == replay["ids"] == list("abcd")
