"""Exercise the compiled course application in an ephemeral local directory."""
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


parser = argparse.ArgumentParser()
mode = parser.add_mutually_exclusive_group()
mode.add_argument('--candidate', nargs='?', const=ROOT / '_site', type=Path)
mode.add_argument('--online', action='store_true')
opts = parser.parse_args()
with ExitStack() as stack:
    folder = opts.candidate
    if folder is None:
        folder = Path(stack.enter_context(TemporaryDirectory())) / 'site'
        subprocess.run(['node', 'tools/courses/build.mjs', folder, '--rehearsal'], cwd=ROOT, check=True)
    if not (folder / 'index.html').is_file():
        raise SystemExit('Build the candidate with tools/pages.py first')
    for obsolete in ('rc', 'anterior', 'workshops', 'framework/workshop.mjs', 'portal', 'fixtures',
                     'navegacao.html', 'portal.js', 'profile.js', 'pilot.js', 'pilot.css'):
        if (folder / obsolete).exists():
            raise ValueError(f'Unexpected public file: {obsolete}')
    http = stack.enter_context(ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(folder.resolve()))))
    Thread(target=http.serve_forever, daemon=True).start()
    stack.callback(http.shutdown)
    url = f'http://127.0.0.1:{http.server_port}/'

    def run(name, *extra):
        print(name, *extra, flush=True)
        subprocess.run(['node', ROOT / 'tools/sql-web' / f'course-{name}.mjs', url, *extra],
                       cwd=ROOT, check=True, timeout=720)

    if opts.candidate:
        run('public')
        run('navigation')
    elif opts.online:
        run('live')
    else:
        groups = [('runtime-cache', 'field'), ('giro',), ('porto',), ('light',), ('navigation',)]
        shard = os.environ.get('BROWSER_SHARD')
        if shard is not None and shard not in ('0', '1', '2', '3', '4'):
            raise SystemExit('BROWSER_SHARD must be 0–4')
        for i, tests in enumerate(groups):
            if shard is not None and i != int(shard):
                continue
            for test in tests:
                run(test)
            run('survey', str(i), str(len(groups)))
