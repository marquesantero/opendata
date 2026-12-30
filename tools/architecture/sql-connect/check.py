"""Run the real Auth and SQL Connect emulators on an isolated loopback network."""
import hashlib
import pwd
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))
from check_stack import PROJECT, identity, server, JAR_HASH, local_rules, FS, request
from recovery import exercise_recovery
from invitation_queries import STATE, STOP, INVITE

ROOT = f'http://127.0.0.1:13628/v1/projects/{PROJECT}/locations/us-central1/services/academy/connectors/pilot'
EMULATOR_HASH = '7ce36de105950172ee6f41100df93c92ba2cd2b2f89cb157740fc1ae808fcebb'


def call(token, operation, variables=None, *, denied=False):
    method = 'executeQuery' if operation.startswith('MyEnrollment') else 'executeMutation'
    headers = {'Content-Type':'application/json'}
    if token:
        headers['X-Firebase-Auth-Token'] = token
    body = json.dumps({'operationName': operation, 'variables': variables or {}}).encode()
    req = Request(f'{ROOT}:{method}', body, headers)
    try:
        r = urlopen(req, timeout=10)
    except HTTPError as err:
        r = err
    with r:
        out=json.load(r)
        if denied:
            assert r.code in (401,403) or out.get('errors'), (operation, r.code, out)
            assert not any(out.get('data',{}).values()), out
            return out
        assert r.code==200 and not out.get('errors'), (operation, r.code, out)
        return out['data']


def exercise(users, sql):
    (uid,a),(_,b),(_,outside)=users
    get=lambda who:call(who,'MyEnrollment')
    assert get(a)=={'enrollment':None}
    for token in [None, outside]:
        for op, args in [('MyEnrollment',{}),('Enroll',{}),('Withdraw',{'enrolledAt':'2026-01-01T00:00:00Z'})]:
            call(token,op,args,denied=True)
    call(a,'Enroll')
    first=get(a)['enrollment']
    assert set(first)=={'enrolledAt','edition','trackId'} and first['trackId']=='data-engineering' and first['edition']=='2026.12'
    duplicate=call(a,'Enroll',denied=True)
    assert duplicate['errors'][0]['extensions']['code']=='ALREADY_EXISTS'
    assert get(b)=={'enrollment':None}
    old={'enrolledAt':first['enrolledAt']}
    assert call(b,'Withdraw',old)['enrollment_deleteMany']==0
    assert call(a,'Withdraw',old)['enrollment_deleteMany']==1
    call(a,'Enroll')
    assert call(a,'Withdraw',old)['enrollment_deleteMany']==0
    current=get(a)['enrollment']
    assert current['enrolledAt']!=first['enrolledAt']
    sql(f"UPDATE pilot_member SET expires_at=now()-interval '1 minute' WHERE learner_uid='{uid}'")
    for op,args in [('MyEnrollment',{}),('Enroll',{}),('Withdraw',{'enrolledAt':current['enrolledAt']})]:
        call(a,op,args,denied=True)
    sql("UPDATE pilot_member SET expires_at=now()+interval '1 day'")
    assert get(a)['enrollment']==current
    assert call(a,'Withdraw',{'enrolledAt':current['enrolledAt']})['enrollment_deleteMany']==1
    assert get(a)=={'enrollment':None}
    print('SQL Connect OK · isolation, invite expiration, duplicate, cancellation and stale requests',flush=True)


def check_invites(users):
    from datetime import datetime, timezone
    url=ROOT.split('/connectors/')[0]+':executeGraphql'
    def execute(query,**variables):
        body=json.dumps({'query':query,'variables':variables}).encode()
        req=Request(url,body,{'Content-Type':'application/json','Authorization':'Bearer owner'})
        with urlopen(req,timeout=10) as res:
            result=json.load(res)
        assert not result.get('errors'),result
        return result['data']
    ids=[u[0] for u in users[:2]]
    until=datetime.fromtimestamp(int(time.time())+1800,timezone.utc).isoformat().replace('+00:00','Z')
    def invite():
        execute(INVITE,a=ids[0],b=ids[1],until=until)
        members=execute(STATE,ids=ids)['pilotMembers']
        assert {m['learnerUid'] for m in members}==set(ids)
        assert all(datetime.fromisoformat(m['expiresAt'])==datetime.fromisoformat(until) for m in members)
    invite()
    assert execute(STOP,ids=ids)['pilotMember_deleteMany']==2
    assert not execute(STATE,ids=ids)['pilotMembers']
    for _,token in users:
        call(token,'MyEnrollment',denied=True)
    invite()
    print('Invitations OK · timed pair, withdrawal and blocked sessions',flush=True)


def run(emulator, fd):
    signal.signal(signal.SIGTERM,lambda *_: sys.exit(0))
    pg = Path('/usr/lib/postgresql/18/bin')
    def pg_run(tool,*args):
        subprocess.run([pg/tool,*args],check=True,stdout=subprocess.DEVNULL)
    def sql(statement):
        pg_run('psql','-X','-h',str(Path.cwd()),'-d','academy','-v','ON_ERROR_STOP=1','-c',statement)
    pg_run('initdb','-D','pg','--auth-local=peer','--auth-host=reject','--no-locale','-E','UTF8')
    pg_run('pg_ctl','-D','pg','-o',f"-c listen_addresses='' -k {Path.cwd()}",'-l','pg.log','-w','start')
    try:
        pg_run('createdb','-h',str(Path.cwd()),'academy')
        Path('firebase.json').write_text(json.dumps({'emulators':{'auth':{'host':'127.0.0.1','port':9099},'ui':{'enabled':False}}}))
        shutil.copytree(HERE/'dataconnect','dataconnect')
        multi = os.environ.get('ODA_AUTH_DEMO') == '1'
        courses = os.environ.get('ODA_COURSES') == '1'
        if courses:
            import course_emulators
            course_emulators.connector()
        if multi:
            import auth_demo
            auth_demo.connector()
        socket_url=f'postgresql:///academy?host={Path.cwd()}&user={pwd.getpwuid(os.getuid()).pw_name}&sslmode=disable'
        with server(['firebase','emulators:start','--only','auth','--project',PROJECT,'--config','./firebase.json'],9099), \
             server([emulator,'dev','-config_dir','dataconnect','-listen','127.0.0.1:13628','-local_connection_string',socket_url],13628):
            users=[identity(x) for x in ('first','second','third')]
            for _ in range(50):
                ready=subprocess.check_output([pg/'psql','-X','-h',str(Path.cwd()),'-d','academy','-Atc',
                                               "SELECT to_regclass('public.pilot_member') IS NOT NULL"],text=True)
                if ready.strip()=='t':
                    break
                time.sleep(.2)
            if os.environ.get('ODA_SNAPSHOT_INPUT')=='1':
                from recovery import restore_pair
                Path('closed.rules').write_text(local_rules(users,'locked'))
                with server(['java','-jar',os.environ['ODA_JAR'],'--host','127.0.0.1','--port','8080',
                             '--project_id',PROJECT,'--single_project_mode','true','--rules','closed.rules'],8080):
                    restore_pair(pg,users,json.loads(sys.stdin.buffer.read(8192)))
                    for _,token in users:
                        call(token,'MyEnrollment',denied=True)
                return
            check_invites(users)
            if courses:
                rules = course_emulators.scoped_rules(local_rules(users))
                Path('courses.rules').write_text(rules)
                with server(['java','-jar',os.environ['ODA_JAR'],'--host','127.0.0.1','--port','8080',
                             '--project_id',PROJECT,'--single_project_mode','true','--rules','courses.rules'],8080):
                    course_emulators.exercise(users,call,pg)
                return
            if multi:
                rules, unverified = auth_demo.accounts(users, sql, call)
            else:
                exercise(users,sql)
                exercise_recovery(pg)
                rules = local_rules(users)
            subprocess.run([HERE.parents[1]/'sql-web/node_modules/.bin/esbuild',HERE/'preview.mjs',
                            '--bundle','--platform=browser','--loader:.png=dataurl','--loader:.svg=dataurl',
                            '--define:AUTH_DEMO='+json.dumps(multi),'--outfile=pilot.js'],check=True)
            Path('demo.rules').write_text(rules)
            with server(['java','-jar',os.environ['ODA_JAR'],'--host','127.0.0.1','--port','8080',
                         '--project_id',PROJECT,'--single_project_mode','true','--rules','demo.rules'],8080):
                if multi:
                    uid, token = unverified
                    for collection in ('profiles','progress'):
                        request(FS+'/'+collection+'/'+uid,token=token,expect=(403,))
                elif not fd:
                    check_profiles(users)
                    check_course_rules(users)
                run_browser(fd, multi)
    finally:
        pg_run('pg_ctl','-D','pg','-m','fast','-w','stop')


def check_profiles(users):
    (uid, owner), (_, other), (outside_uid, outsider) = users
    ref = FS + '/profiles/' + uid
    request(ref, token=owner, expect=(404,))
    fields = {'nickname': {'stringValue': 'Lua'}, 'avatar': {'integerValue': '2'}}
    for extra in [{'nickname': {'stringValue': 'x'*33}}, {'nickname': {'stringValue': 'x\ny'}},
                  {'avatar': {'integerValue': '3'}}, {'avatar': {'integerValue': '-2'}},
                  {'avatar': {'stringValue': '1'}}, {'email': {'stringValue': 'unexpected'}}]:
        request(ref, 'PATCH', {'fields': {**fields, **extra}}, owner, (403,))
    request(ref, 'PATCH', {'fields': fields}, owner)
    for token in (None, other, outsider):
        request(ref, token=token, expect=(401,403))
        request(ref, 'PATCH', {'fields': fields}, token, (401,403))
        request(ref, 'DELETE', token=token, expect=(401,403))
    request(FS+'/profiles/'+outside_uid, token=outsider, expect=(403,))
    request(FS+'/profiles', token=owner, expect=(403,))
    request(ref, 'DELETE', token=owner)
    request(ref, token=owner, expect=(404,))
    print('Private profile rules OK · owner only, no lists, nickname and avatar validation', flush=True)


def check_course_rules(users):
    """Try malformed summaries on the loopback emulator before the browser starts."""
    (uid, owner), (_, other), _ = users
    ref = FS + '/progress/' + uid

    def value(item):
        if isinstance(item, dict):
            return {'mapValue': {'fields': {key: value(v) for key, v in item.items()}}}
        return {'integerValue': str(item)} if isinstance(item, int) else {'stringValue': item}

    def create(courses, token=owner, allowed=False):
        doc = {'catalogVersion': '2026.12', 'schemaVersion': 4, 'generation': '1'*32, 'revision': 1,
               'areas': {f'a{i:02d}': '0'*(9 if i == 3 else 7) for i in range(1, 13)},
               'continuation': {'bookmark': 0, 'flags': '0'*430,
                                'due': {key: 0 for key in ['P03', 'P06', 'P09', 'P12']}},
               'courses': courses}
        op = {'update': {'name': ref.split('/v1/')[1], 'fields': value(doc)['mapValue']['fields']},
              'currentDocument': {'exists': False},
              'updateTransforms': [{'fieldPath': 'updatedAt', 'setToServerValue': 'REQUEST_TIME'}]}
        request(FS+':commit', 'POST', {'writes': [op]}, token, (200,) if allowed else (403,))

    key = 'logic__2026_12'
    course = {'levels': '2'+'0'*25, 'checks': '1'+'0'*78,
              'dates': '0:0:0,'*26, 'last': 1, 'activity': 1, 'updated': 42}
    create({'logic__2027_01': course})
    create({key: course}, other)
    for patch in [{'draft': 'private'}, {'levels': '4'*26}, {'checks': '0'*80},
                  {'last': 27}, {'activity': -1}, {'dates': 'notes'}]:
        create({key: {**course, **patch}})
    create({key: course}, allowed=True)
    request(ref, token=other, expect=(403,))
    request(ref, 'DELETE', token=owner)
    print('Course rules OK · private owner, scope, edition, shape and extra fields', flush=True)


def run_browser(fd, multi):
    if fd:
        from serve import preview
        preview(socket.socket(fileno=int(fd)))
        return
    with server([sys.executable,'-I', HERE/'serve.py'],19379 if multi else 19376):
        script = 'auth-browser.mjs' if multi else 'browser.mjs'
        subprocess.run(['node',HERE/script],check=True)


def main():
    if not __debug__ or not os.geteuid() or PROJECT!='demo-opendataacademy':
        raise SystemExit('Use a non-root user, a demo project and Python assertions')
    if os.environ.get('ODA_SQL_SANDBOX')!='1':
        emulator=Path.home()/'.cache/firebase/emulators/dataconnect-emulator-3.4.7'
        if hashlib.sha256(emulator.read_bytes()).hexdigest()!=EMULATOR_HASH:
            raise SystemExit('Unexpected emulator version')
        jar=Path(os.environ.get('FIRESTORE_JAR', Path.home()/'.cache/firebase/emulators/cloud-firestore-emulator-v1.21.0.jar')).resolve()
        if not jar.is_file() or hashlib.sha256(jar.read_bytes()).hexdigest()!=JAR_HASH:
            raise SystemExit('Set FIRESTORE_JAR to the verified Firestore emulator v1.21.0')
        multi = sys.argv[1:] in (['--auth-check'], ['--auth-preview'])
        preview = sys.argv[1:] in (['--preview'], ['--auth-preview'])
        browser=os.environ.get('CHROMIUM')
        if not browser and not preview:
            browser=subprocess.check_output(['node','--input-type=module','-e',
                "import {chromium} from 'playwright-core'; console.log(chromium.executablePath())"],
                cwd=HERE.parents[1]/'sql-web',text=True).strip()
            if not Path(browser).exists():
                browser=next((str(p) for p in sorted((Path.home()/'.cache/ms-playwright').glob(
                    'chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell'), reverse=True)),None)
            if not browser:
                raise SystemExit('Run make setup first or set CHROMIUM')
        with tempfile.TemporaryDirectory(prefix='oda-connect-') as folder:
            env={'HOME':folder,'ODA_JAR':str(jar),'CHROMIUM':browser or '','ODA_SNAPSHOT':os.environ.get('ODA_SNAPSHOT',''),'CI':'true','PATH':'/usr/local/bin:/usr/bin:/bin','ODA_SQL_SANDBOX':'1',
                 'FIREBASE_CLI_DISABLE_UPDATE_CHECK':'true'}
            if multi:
                env['ODA_AUTH_DEMO']='1'
            fds=()
            if preview:
                # Only the portal socket is reachable from the host. Admin APIs stay inside the namespace.
                listener=socket.create_server(('127.0.0.1',19379 if multi else 19376))
                fds=(listener.fileno(),)
            elif sys.argv[1:]==['--courses']:
                env['ODA_COURSES']='1'
            elif sys.argv[1:]==['--snapshot']:
                env['ODA_SNAPSHOT_INPUT']='1'
            elif sys.argv[1:] and not multi:
                raise SystemExit('Usage: python3 check.py [--courses|--preview|--snapshot|--auth-preview|--auth-check]')
            command=['unshare','-Un','--map-current-user','--keep-caps','sh','-ec',
                            'ip link set lo up; exec "$@"','sh',sys.executable,'-I',str(HERE/'check.py'),
                            str(emulator),str(fds[0]) if fds else '']
            child=subprocess.Popen(command,env=env,cwd=folder,pass_fds=fds,start_new_session=True)
            try:
                signal.signal(signal.SIGTERM,lambda *_: sys.exit(0))
                if child.wait():
                    raise SystemExit('SQL Connect check failed')
            except KeyboardInterrupt:
                pass
            finally:
                if child.poll() is None:
                    child.terminate()
                    child.wait(timeout=30)
        return
    assert {n for _,n in socket.if_nameindex()}=={'lo'} and Path.cwd()==Path.home()
    assert Path.cwd().name.startswith('oda-connect-') and not list(Path.cwd().iterdir())
    run(sys.argv[1],sys.argv[2])


if __name__=='__main__':
    main()
