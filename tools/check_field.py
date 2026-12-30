"""Independent contract checks for the Giro workshop. No solution in the student ZIP."""
import csv as csv_reader
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def reconcile(events, bank):
    receipts = dict(bank)
    if len(receipts) != len(bank):
        raise ValueError("duplicate")
    seen, latest = {}, {}
    for trip, version, state, amount in events:
        if state not in ("VOID", "CLOSED"):
            raise ValueError(state)
        if seen.setdefault((trip, version), (state, amount)) != (state, amount):
            raise ValueError(trip)
        latest[trip] = max(version, latest.get(trip, 0))
    active = {k: seen[k, v][1] for k, v in latest.items() if seen[k, v][0] == "CLOSED"}
    diff = sorted(k for k in active.keys() | receipts.keys() if active.get(k) != receipts.get(k))
    return ("hold" if diff else "publish", sum(active.values()), diff)


def check_cluster_kit():
    # Offline packaging check. The real cluster is opt-in via make giro-check.
    folder = ROOT / 'docs/field/cluster'
    desk = (ROOT / 'framework/engineering/practice.mjs').read_text()
    for name in ('lab.py', 'sandbox.py', 'worker.py', 'pipeline.py', 'access.sql', 'requirements.in', 'requirements.lock'):
        source = (folder / name).read_text()
        assert source and repr(name) in desk
        if name.endswith('.py'):
            compile(source, name, 'exec')
    data = json.loads((folder / 'example.json').read_text())
    assert data['format'] == 'giro-v1'
    assert [r['scenario'] for r in data['runs']] == ['normal','failure','quorum','conflict','mismatch']
    for run in data['runs']:
        case = run['scenario']
        assert run['denied'] == 5 and run['cluster']['denied'] == 2
        assert run['visible'] == (1800 if case in ('conflict','mismatch') else 2400)
        assert run['cluster']['unconfirmed'] == ([4] if case == 'quorum' else [])
        assert run['pipeline']['settlement'][0]['delivery'] == (2 if case == 'failure' else 1)
    for language in ['PT','EN']:
        guide = (folder.parent / (language+'.md')).read_text()
        for name in ['setup','normal','failure','quorum','conflict','mismatch','all']:
            assert 'python3 cluster/lab.py ' + name in guide
    print('Giro cluster · scripts, sample evidence and bilingual instructions OK')


def check_porto():
    # No VM, network or credentials required by this contract check.
    root = ROOT / 'docs/field/porto'
    reader = (root / 'report.js').read_text()
    for path in root.iterdir():
        if path.is_file() and path.suffix not in ('.md', '.js'):
            assert repr(path.name) in reader, path
    subprocess.run(['bash', '-n', root / 'guest.sh'], check=True)
    for url, checksum in json.loads((root / 'artifacts.json').read_text()).values():
        assert url.startswith('https://') and len(bytes.fromhex(checksum)) in (32, 64)
    for language in ('PT', 'EN'):
        guide = (root / (language + '.md')).read_text()
        for mode in ('setup', 'setup-data', 'setup-kube', 'data', 'all', 'kube', 'mismatch', 'incident', 'continuous', 'identity', 'recovery'):
            assert 'python3 porto/lab.py ' + mode in guide
    for name, mode in [('example', 'all'), ('mismatch', 'mismatch'), ('incident', 'incident')]:
        r = json.loads((root / (name + '.json')).read_text())
        assert r['format'] == 'porto-v1' and r['mode'] == mode
        assert r['kafka']['initial'] != r['kafka']['replacement']
        assert r['kafka']['isr'] == [3, 2, 3]
        assert r['bronze'] == dict(next_offsets=[4, 2], reused=1, objects=2)
        assert r['airflow'] == dict(bronze=2, silver=1, verify=1, release=1)
        assert r['silver']['executors'] == 2 and r['silver']['versions'] == 5
        rows, bank = r['silver']['rows'], r['verify']['rows']
        assert sum(v for _, v in rows) == sum(v for _, v in bank) == 2400
        assert r['verify']['matches'] == (rows == bank) == (mode != 'mismatch')
        if mode == 'all':
            assert r['verify']['kubernetes'] == dict(node_count=1, rejected=1, accepted=1, sha256=r['silver']['sha256'])
            assert r['release'] == dict(decision='published', visible=2400)
        elif mode == 'incident':
            recovery, race = r['silver']['recovery'], r['release']['race']
            assert 'kubernetes' not in r['verify'] and recovery['partition'] in (0, 1)
            assert recovery['workers_seen'] == 3 and recovery['retries'] == 1
            assert recovery['reads'] == ([2, 1] if recovery['partition'] == 0 else [1, 2])
            assert recovery['events_read'] == sum(recovery['reads'][i] for i, _ in r['kafka']['offsets'])
            assert set(race['status']) == {'A', 'B'} and sorted(race['status'].values()) == [200, 412]
            assert race['status'][race['winner']] == 200 and (race['base'], race['visible_batch']) == (0, 1)
            assert r['release']['visible'] == 2400 and r['release']['decision'] == 'published'
        else:
            assert 'kubernetes' not in r['verify'] and r['release'] == dict(decision='hold', visible=1800)
    clock = json.loads((root / 'continuous.json').read_text())
    assert clock['mode'] == 'continuous' and clock['airflow']['scheduled'] == 3
    assert clock['airflow']['overlap'] is False
    # Independent calculation from the two CSVs. A preview never authorizes a bank release.
    def events(path):
        with path.open() as file:
            return [(r['trip'],int(r['version']),r['state'],int(r['cents'])) for r in csv_reader.DictReader(file)]
    initial = events(root.parent / 'trips.csv')
    correction = events(root / 'corrections.csv')
    with (root.parent / 'bank.csv').open() as file:
        statement = [(r['trip'],int(r['cents'])) for r in csv_reader.DictReader(file)]
    assert correction == [('B8',2,'CLOSED',950), ('B8',1,'CLOSED',1200)]
    assert reconcile(initial,statement) == ('publish', clock['airflow']['cycles'][0]['cents'], [])
    assert reconcile(initial+correction,statement) == ('hold', clock['airflow']['cycles'][2]['cents'], ['B8'])
    start = [0, 0]
    for row, expected in zip(clock['airflow']['cycles'], [
        ([4, 2], 6, True, 3, 2400), ([4, 2], 0, False, 0, 2400), ([4, 4], 2, True, 1, 2150)
    ], strict=True):
        assert row['start'] == start and row['events'] == sum(row['next']) - sum(start)
        assert (row['next'], row['events'], row['changed'], row['updated'], row['cents']) == expected
        start = row['next']
    resumed = json.loads((root / 'recovery.json').read_text())
    assert resumed['mode'] == 'recovery' and resumed['format'] == 'porto-v1'
    proof = resumed['airflow'].pop('recovery')
    assert resumed['airflow'] == clock['airflow']
    assert proof['kafka_before'] == [4,2] and proof['checkpoint'] == proof['kafka_after'] == [4,4]
    assert proof['attempts'] == ['failed','success'] and proof['writes'] == [1,0]
    assert proof['replayed'] == len(initial+correction) and proof['etag_preserved'] is True
    assert proof['version'] == 2 and proof['rejected'] == ['A7','B8']
    assert sum(proof['actual'].values()) == sum(proof['control'].values()) == 2150
    assert reconcile(initial+correction,proof['actual'].items()) == ('publish',2150,[])
    assert reconcile(initial+correction,proof['control'].items()) == ('hold',2150,['A7','B8'])
    print('Porto · recovered checkpoint and equal-total control checked against both CSVs')
    identity = json.loads((root / 'identity.json').read_text())
    assert identity['mode'] == 'identity' and set(identity) == {'format', 'mode', 'kubernetes'}
    kube = identity['kubernetes']
    assert set(kube) == {'node_count','accepted','rejected','sha256','access'}
    assert kube['accepted'] == kube['rejected'] == kube['node_count'] == 1
    assert kube['access'] == {'reader_read':200,'reader_list':403,'visitor_read':403,'other-app_read':401}
    assert kube['sha256'] == hashlib.sha256((root.parent / 'bank.csv').read_bytes()).hexdigest()
    print('Porto · three serialized cycles, incremental offsets and four OIDC/RBAC decisions OK')
    print('Porto · local evidence, published and held batches, guest script and kit OK')


def test():
    check_cluster_kit()
    check_porto()
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        for source in (ROOT / "docs/field").iterdir():
            if source.is_file():
                shutil.copy(source, root)

        def run(*args, error=False):
            p = subprocess.run([sys.executable, *args], cwd=root, text=True, capture_output=True)
            assert p.returncode == int(error), p.stderr
            return p.stdout

        assert (root/'LICENSE').read_bytes() == (ROOT/'LICENSE').read_bytes()
        assert run("acceptance.py", error=True).count("REVIEW") == 10
        import inspect
        (root / "submission.py").write_text(inspect.getsource(reconcile))
        assert run("acceptance.py").count("OK") == 10
        assert run("warehouse.py", "--fail", error=True).strip() == "ROLLED BACK 0"
        for count in (5, 0):
            assert json.loads(run("warehouse.py")) == dict(inserted=count, active_cents=2400)
        csv = root / "trips.csv"
        original = csv.read_text()
        def dispatch(command, error=False):
            return run('dispatch.py', command, error=error)
        assert 'stream 6' in dispatch('load')
        assert 'start publish' not in dispatch('crash', True)
        assert dispatch('status').splitlines() == ["offsets [('audit', 6)]", "versions 1", "published []"]
        assert 'settlement delivered 6' in dispatch('run')
        assert 'settlement delivered 0' in dispatch('run')
        assert 'stream 12' in dispatch('load')
        assert 'published 2400' in dispatch('run')
        assert dispatch('status').splitlines() == ["offsets [('audit', 12), ('settlement', 12)]", "versions 5", "published [(2400,)]"]
        assert dispatch('read').splitlines() == ['public_total [(2400,)]', 'denied ledger', 'denied release']
        bank = root/'bank.csv'
        bank.write_text('trip,cents\nA7,1300\nB8,1100\n')
        assert 'published' not in dispatch('run', True)
        assert 'published [(2400,)]' in dispatch('status')
        csv.write_text(original + "B8,1,CLOSED,1250\n")
        assert 'stream 19' in dispatch('load')
        assert 'start publish' not in dispatch('run', True)
        assert dispatch('status').splitlines() == ["offsets [('audit', 19), ('settlement', 18)]", "versions 5", "published [(2400,)]"]
        print("Giro · independent offsets, crash before ack, replay, bank mismatch, blocked conflict and restricted reader OK")
        run("warehouse.py", error=True)
        csv.write_text(original)
        assert json.loads(run("warehouse.py"))["active_cents"] == 2400
        print("Giro · clean, replay, conflict, rollback and 10 acceptance cases OK")


if __name__ == "__main__":
    test()
