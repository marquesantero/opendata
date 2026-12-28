"""Linux-only, no shared credentials, no external network. See OPERACAO.md."""
from contextlib import contextmanager
from pathlib import Path
import hashlib
import json
import os
import re
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.parse import urlencode

HERE = Path(__file__).resolve().parent
PROJECT = 'demo-opendataacademy'
AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/'
FS = f'http://127.0.0.1:8080/v1/projects/{PROJECT}/databases/(default)/documents'
SQL = 'http://127.0.0.1:3011/enrollment'
JAR_HASH = 'c3d3680a89d946a90a027365ea14c26c6472a162bcf37f099bbb1ebd66d25e8e'


def request(url, method='GET', body=None, token=None, expect=(200,), headers=None):
    if not url.startswith((AUTH, FS, SQL)):
        raise ValueError('Only emulators are allowed')
    h = {'Content-Type': 'application/json', **(headers or {})}
    if token:
        h['Authorization'] = 'Bearer ' + token
    req = Request(url, None if body is None else json.dumps(body).encode(), h, method=method)
    try:
        response = urlopen(req, timeout=15)
    except HTTPError as err:
        response = err
    with response:
        data = response.read()
        if response.code not in expect:
            raise AssertionError((method, url.split('?')[0], response.code, data[:220]))
        return json.loads(data) if data else None


@contextmanager
def server(command, port, extra=None):
    with tempfile.TemporaryFile() as log:
        proc = subprocess.Popen(command, stdout=log, stderr=log, start_new_session=True,
                                env={**os.environ, **(extra or {})})
        try:
            for _ in range(240):
                if proc.poll() is not None:
                    raise RuntimeError(f'{command[0]} failed to start on {port}')
                try:
                    with socket.create_connection(('127.0.0.1', port), .2):
                        break
                except OSError:
                    time.sleep(.15)
            else:
                raise TimeoutError(command[0])
            yield
        finally:
            if proc.poll() is None:
                os.killpg(proc.pid, signal.SIGTERM)
                try:
                    proc.wait(timeout=8)
                except subprocess.TimeoutExpired:
                    os.killpg(proc.pid, signal.SIGKILL)
                    proc.wait()


def identity(name):
    mock = json.dumps({'sub': name, 'email': name + '@example.invalid', 'email_verified': True})
    result = request(AUTH+'accounts:signInWithIdp?key=demo-only', 'POST', {
        'postBody': urlencode({'providerId': 'google.com', 'id_token': mock}),
        'requestUri': 'http://127.0.0.1', 'returnSecureToken': True,
    })
    uid = result['localId']
    assert re.fullmatch(r'[A-Za-z0-9_-]{1,128}', uid)
    return uid, result['idToken']


def local_rules(users, mode='pilot'):
    # No project option. The template is closed and only accepts emulator tokens.
    if mode=='restore':
        sys.path.insert(0,str(HERE))
        from pilot_rules import render_restore
        return render_restore(users[0][0],int(time.time()*1000)+900000,emulated=True)
    if mode not in ('pilot','paused','off','expired','locked'):
        raise ValueError('unknown rule mode')
    if mode in ('pilot','expired'):
        sys.path.insert(0,str(HERE))
        from pilot_rules import render_pair
        expiry=int(time.time()*1000)+(86400000 if mode=='pilot' else -60000)
        return render_pair([user[0] for user in users[:2]],expiry,emulated=True)
    if mode=='locked':
        return (HERE/'firestore/locked.rules').read_text()
    a,b=[user[0] for user in users[:2]]
    if a==b or not all(re.fullmatch(r'[A-Za-z0-9_-]{1,128}',uid) for uid in (a,b)):
        raise ValueError('invalid demo accounts')
    template=(HERE/'firestore.rules').read_text()
    expiry=int(time.time()*1000)+86400000
    active=mode
    return (template.replace('student-A',a).replace('student-B',b)
            .replace("return 'off'",f"return '{active}'").replace('return 0;',f'return {expiry};'))


def firestore(jar, users):
    (a, token), (_, other), (c, outsider) = users
    ref = FS + '/progress/' + a
    sample = json.loads((HERE.parents[1]/'ARQUITETURA.md').read_text().split('```json')[1].split('```')[0])
    def value(v):
        if v is None:
            return {'nullValue': None}
        if isinstance(v, dict):
            return {'mapValue': {'fields': {k: value(x) for k, x in v.items()}}}
        return {'integerValue': str(v)} if isinstance(v, int) else {'stringValue': v}

    def write(revision, allowed=False, **changes):
        fields = {**sample, 'revision': revision, **changes}
        fields.pop('updatedAt')
        op = {'update': {'name': ref.split('/v1/')[1], 'fields': value(fields)['mapValue']['fields']},
              'updateTransforms': [{'fieldPath': 'updatedAt', 'setToServerValue': 'REQUEST_TIME'}]}
        request(FS+':commit', 'POST', {'writes': [op]}, token, (200,) if allowed else (403,))

    for mode in ['pilot', 'restore', 'paused', 'off', 'expired', 'locked']:
        Path('demo.rules').write_text(local_rules(users,mode))
        with server(['java', '-jar', jar, '--host', '127.0.0.1', '--port', '8080',
                     '--project_id', PROJECT, '--single_project_mode', 'true', '--rules', 'demo.rules'], 8080):
            if mode=='restore':
                request(ref,token=token,expect=(404,))
                request(ref,token=other,expect=(403,))
                request(FS+'/progress/'+users[1][0],token=other,expect=(403,))
                request(FS+'/progress',token=token,expect=(403,))
                request(ref,'DELETE',token=token,expect=(403,))
                write(1)
            elif mode == 'pilot':
                write(1, True)
                first = request(ref, token=token)
                assert first['fields']['revision']['integerValue']=='1'
                request(ref, 'DELETE', token=other, expect=(403,))
                for auth in (None, other):
                    request(ref, token=auth, expect=(401, 403))
                    request(ref, 'DELETE', token=auth, expect=(401, 403))
                request(FS+'/progress/'+c, token=outsider, expect=(403,))
                request(FS+'/progress', token=token, expect=(403,))
                write(1)
                write(3)
                write(2, role='admin')
                write(2, generation='f'*32)
                write(2, catalogVersion='unknown')
                write(2, areas={**sample['areas'], 'a01':'4000000'})
                write(2, schemaVersion=2, resume={'code':'no'})
                write(2, schemaVersion=2, resume={'unit':'07.03','step':4,'language':'pt','scenario':'after-write'})
                write(2, areas={**sample['areas'],'a03':'0000000'})
                write(2, revisionNumber=3)
                write(2, areas={**sample['areas'],'a01':0})
                write(2, True, schemaVersion=2, resume={'unit':'07.03','step':2,'language':'pt','scenario':'after-write'})
                write(3)
                second = request(ref, token=token)
                assert second['fields']['revision']['integerValue']=='2'
                request(ref, 'DELETE', token=token)
                request(ref, token=token, expect=(404,))
            else:
                write(1)
                request(ref, token=token, expect=(404,) if mode=='paused' else (403,))
                if mode!='paused':
                    request(ref,'DELETE',token=token,expect=(403,))
                    request(FS+'/progress',token=token,expect=(403,))
            print('Firestore OK:', mode, flush=True)


def postgrest(binary, users):
    import jwt
    pg = next(p for p in sorted(Path('/usr/lib/postgresql').glob('*/bin'), reverse=True)
              if (p/'initdb').exists())
    def run(tool, *args, sql=None):
        subprocess.run([pg/tool, *args], input=sql, text=True, stdout=subprocess.DEVNULL, check=True)

    run('initdb', '-D', 'pg', '--auth-local=peer', '--auth-host=reject', '--no-locale', '-E', 'UTF8')
    options = f"-c listen_addresses='' -k {Path.cwd()} -c opendata.fixture=synthetic"
    run('pg_ctl', '-D', 'pg', '-o', options, '-l', 'pg.log', '-w', 'start')
    try:
        a, b, outsider = [uid for uid, _ in users]
        fixture = (HERE/'enrollment.test.sql').read_text().split('SET LOCAL ROLE anon;')[0]
        fixture = fixture.replace('student-A', a).replace('student-B', b)
        manifest = (HERE.parents[1]/'docs/grade/edition.js').read_text()
        for field in ('track','version'):
            literal = re.search(field+r":('[^']+')",manifest)[1]
            assert literal in fixture
        run('psql', '-X', '-h', str(Path.cwd()), '-d', 'postgres', '-v', 'ON_ERROR_STOP=1',
            sql=fixture+'''
              CREATE ROLE authenticated NOLOGIN NOBYPASSRLS;
              REVOKE ALL ON academy.enrollment FROM authenticated;
              ALTER TABLE academy.enrollment ADD COLUMN internal_note text;
              COMMIT;''')
        secret = secrets.token_hex(32)
        config = {'PGRST_DB_URI': 'postgresql:///postgres?host='+str(Path.cwd()),
                  'PGRST_DB_SCHEMAS':'academy', 'PGRST_DB_ANON_ROLE':'anon',
                  'PGRST_SERVER_HOST':'127.0.0.1', 'PGRST_SERVER_PORT':'3011',
                  'PGRST_JWT_SECRET':secret, 'PGRST_DB_POOL':'2'}
        # Local issuer only. The hosted integration validates Firebase tokens itself.
        def sign(uid, **overrides):
            return jwt.encode({'iss':'https://securetoken.google.com/'+PROJECT, 'aud':PROJECT, 'sub':uid,
                               'firebase':{'sign_in_provider':'google.com'}, 'exp':int(time.time())+300,
                               **overrides}, secret, algorithm='HS256')
        with server([binary], 3011, config):
            listing = SQL+'?select=learner_uid,track_id,edition,enrolled_at'
            row = {'learner_uid':a,'track_id':'data-engineering','edition':'2026.12'}
            request(SQL, 'POST', row, sign(a), (201,))
            request(SQL, 'POST', row, sign(a), (409,))
            for other in (None, sign(b), sign(outsider), sign(a,aud='demo-invalid')):
                assert request(listing, token=other)==[]
                request(SQL,'POST',row,other,(401,403))
            request(listing, token=sign(a,exp=1), expect=(401,))
            request(listing, token=sign(a,role='authenticated'),expect=(401,403,406))
            request(SQL+'?select=internal_note',token=sign(a),expect=(401,403))
            request(SQL, token=sign(a), headers={'Accept-Profile':'auth'}, expect=(406,))
            refused = request(SQL,'POST',{**row,'enrolled_at':'2026-01-01'},sign(a),(401,403))
            assert refused['code']=='42501'
            def cancel_url():
                record, = request(listing, token=sign(a))
                return SQL+'?'+urlencode({k:'eq.'+v for k,v in record.items()})
            old = cancel_url()
            request(old,'DELETE',token=sign(a),expect=(204,))
            request(SQL,'POST',row,sign(a),(201,))
            request(old,'DELETE',token=sign(a),expect=(204,))
            assert cancel_url()!=old
            print('PostgREST OK: RLS, issuer simulation, isolation, duplicate and stale requests')
    finally:
        run('pg_ctl', '-D', 'pg', '-m', 'fast', '-w', 'stop')


def main():
    if PROJECT != 'demo-opendataacademy':
        raise SystemExit('Only the fixed demo project is allowed')
    if not __debug__ or os.geteuid()==0:
        raise SystemExit('Run as an unprivileged user with Python assertions enabled.')
    if len(sys.argv)!=3:
        raise SystemExit('Usage: python3 check_stack.py <firestore.jar> <postgrest>')
    jar, binary = map(lambda p:str(Path(p).resolve()),sys.argv[1:])
    if hashlib.sha256(Path(jar).read_bytes()).hexdigest()!=JAR_HASH:
        raise SystemExit('Unexpected Firestore emulator build')
    if hashlib.sha256(Path(binary).read_bytes()).hexdigest()!='6c099a18fb02ed3cc502cf43608f7982e3677759e1862344f8680c4033c85ee2':
        raise SystemExit('Unexpected PostgREST build')
    if os.environ.get('ODA_LOCAL_ONLY')!='1':
        with tempfile.TemporaryDirectory(prefix='oda-stack-') as dest:
            env={'HOME':dest,'CI':'true','PATH':'/usr/local/bin:/usr/bin:/bin',
                 'ODA_LOCAL_ONLY':'1','FIREBASE_CLI_DISABLE_UPDATE_CHECK':'true'}
            subprocess.run(['unshare','-Un','--map-current-user','--keep-caps','sh','-ec',
                            'ip link set lo up; exec "$@"','sh',sys.executable,'-I',
                            str(Path(__file__).resolve()),jar,binary],env=env,cwd=dest,check=True)
        return
    assert {n for i,n in socket.if_nameindex()}=={'lo'} and Path.home()==Path.cwd()
    assert Path.cwd().name.startswith('oda-stack-') and not list(Path.cwd().iterdir())
    assert not any(k.startswith(('GOOGLE_', 'GCLOUD_', 'FIREBASE_TOKEN','PGSERVICE')) for k in os.environ)
    Path('firebase.json').write_text(json.dumps({'emulators':{
        'auth':{'host':'127.0.0.1','port':9099},'ui':{'enabled':False}}}))
    with server(['firebase','emulators:start','--only','auth','--project',PROJECT,
                 '--config','./firebase.json'],9099):
        users=[identity(x) for x in ('first','second','third')]
        print('Auth emulator OK: three synthetic accounts',flush=True)
        firestore(jar,users)
        postgrest(binary,users)


if __name__=='__main__':
    main()
