"""Time the existing Playwright install, including a cache hit, without telemetry."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time

core = Path(__file__).resolve().parent / "sql-web/node_modules/playwright-core"
revision = next(item["revision"] for item in json.loads((core/"browsers.json").read_text())["browsers"]
                if item["name"] == "chromium-headless-shell")
if sys.platform == "darwin":
    default = Path.home() / "Library/Caches"
elif os.name == "nt":
    default = Path(os.environ.get("LOCALAPPDATA", Path.home()/"AppData/Local"))
else:
    default = Path(os.environ.get("XDG_CACHE_HOME", Path.home()/".cache"))
override = os.environ.get("PLAYWRIGHT_BROWSERS_PATH")
cache = core/".local-browsers" if override == "0" else Path(override or default/"ms-playwright")
state = "present" if (cache/f"chromium_headless_shell-{revision}").is_dir() else "absent"
start = time.monotonic()
result = subprocess.run(["node", core/"cli.js", "install", "chromium", "--only-shell"])
elapsed = time.monotonic() - start
message = (f"Chromium headless shell {revision} · before install: {state} · "
           f"{elapsed:.2f} s · {'OK' if result.returncode == 0 else 'failed'}")
print(message)
if os.environ.get("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        print(message, file=summary)
raise SystemExit(result.returncode)
