"""Exercise a scoped backup and restore entirely inside check.py's disposable cluster."""
from pathlib import Path
import socket
import subprocess


def exercise_recovery(pg):
    folder=Path.cwd()
    if ({name for _,name in socket.if_nameindex()}!={'lo'} or not folder.name.startswith('oda-connect-')
            or folder!=Path.home() or not (folder/'pg/PG_VERSION').exists()):
        raise RuntimeError('Disposable local cluster required')

    def run(tool,*args):
        return subprocess.check_output([pg/tool,'-h',folder,*args],text=True)

    def query(database,statement):
        return run('psql','-X','-v','ON_ERROR_STOP=1','-At','-d',database,'-c',statement).strip()

    assert query('academy','SHOW listen_addresses')==''
    assert query('academy','SELECT count(*) FROM public.enrollment')=='0'
    # Enrollments must survive, but restoring a snapshot must never reopen invitations.
    query('academy',"""INSERT INTO public.enrollment(learner_uid,track_id,edition,enrolled_at)
                       SELECT learner_uid, 'data-engineering', '2026.12', clock_timestamp()
                       FROM public.pilot_member""")
    archive=folder/'enrollment.dump'
    run('pg_dump','-d','academy','-Fc','--no-owner','--no-privileges',
        '--table=public.enrollment','--file',archive)
    run('createdb','recovery')
    run('pg_restore','--exit-on-error','--single-transaction','--no-owner','--no-privileges',
        '-d','recovery',archive)
    projection="""SELECT learner_uid,track_id,edition,enrolled_at AT TIME ZONE 'UTC'
                  FROM public.enrollment ORDER BY learner_uid,track_id,edition"""
    source=query('academy',projection)
    assert len(source.splitlines())==2 and source==query('recovery',projection)
    assert query('recovery',"SELECT to_regclass('public.pilot_member') IS NULL")=='t'
    assert query('recovery',"""SELECT count(*) FROM pg_constraint
            WHERE conrelid='public.enrollment'::regclass AND contype='p'""")=='1'
    assert query('recovery',"""WITH repeated AS (
            INSERT INTO public.enrollment SELECT * FROM public.enrollment
            ON CONFLICT DO NOTHING RETURNING *) SELECT count(*) FROM repeated""")=='0'
    run('dropdb','recovery')
    archive.unlink()
    query('academy','DELETE FROM public.enrollment')
    print('PostgreSQL recovery OK · two synthetic rows, timestamps and keys, no guest list',flush=True)


def restore_pair(pg,users,rows):
    """Run inside check.py's isolated network. Never copy real identities or permissions."""
    from check_stack import request, FS, PROJECT
    from datetime import datetime
    import secrets
    import re
    from snapshot import validate
    from portability import project
    import json
    assert PROJECT=='demo-opendataacademy' and {name for _,name in socket.if_nameindex()}=={'lo'}
    folder=Path.cwd()
    assert folder==Path.home() and folder.name.startswith('oda-connect-')
    validate(rows)
    def query(statement,stdin=None):
        return subprocess.check_output([pg/'psql','-X','-v','ON_ERROR_STOP=1','-h',folder,'-d','academy',
                                        '-At','-c',statement],text=True,input=stdin).strip()
    assert query('SHOW listen_addresses')==''
    assert query('SELECT count(*) FROM pilot_member')=='0'
    assert query('SELECT count(*) FROM enrollment')=='0'
    expected={}
    for (uid,_),row in zip(users,rows):
        assert re.fullmatch('[A-Za-z0-9_-]{1,128}',uid)
        expected[uid]=[row['track'],row['edition'],datetime.fromisoformat(row['enrolled'])]
    lines=''.join(f'{uid}\t{track}\t{edition}\t{stamp.isoformat()}\n'
                  for uid,(track,edition,stamp) in expected.items())
    query('COPY public.enrollment(learner_uid,track_id,edition,enrolled_at) FROM STDIN',lines)
    result=query('SELECT learner_uid,track_id,edition,enrolled_at FROM enrollment')
    assert {u:[t,e,datetime.fromisoformat(d)] for u,t,e,d in
            (line.split('|') for line in result.splitlines())}==expected
    for (uid,token),row in zip(users,rows):
        url=FS+'/progress/'+uid
        fields={'areas':{'mapValue':{'fields':{k:{'stringValue':v} for k,v in row['areas'].items()}}},
                'schemaVersion':{'integerValue':'1'},'catalogVersion':{'stringValue':row['edition']},
                'revision':{'integerValue':str(row['revision'])},'generation':{'stringValue':secrets.token_hex(16)}}
        op={'update':{'name':url.split('/v1/')[1],'fields':fields},'currentDocument':{'exists':False},
            'updateTransforms':[{'fieldPath':'updatedAt','setToServerValue':'REQUEST_TIME'}]}
        request(FS+':commit','POST',{'writes':[op]},'owner')
        restored=request(url,token='owner')['fields']
        assert restored.pop('updatedAt')['timestampValue'] and restored==fields
        request(url,token=token,expect=(403,))
    assert query('SELECT count(*) FROM pilot_member')=='0'
    print('Isolated restore OK · 2 enrollments, 2 documents, 172 slots, fresh generations, zero invitations')

    # Rehearse interruptions exclusively on disposable emulator identities, never on cloud accounts.
    from check_stack import AUTH
    assert FS.startswith('http://127.0.0.1:8080/') and AUTH.startswith('http://127.0.0.1:9099/')
    (first,first_token),(other,other_token)=users[:2]
    # The preferences in this exercise are always invented here, never taken from a live profile.
    def read(collection, uid):
        url = f'{FS}/{collection}/{uid}'
        data = request(url, token='owner', expect=(200,404))
        if data.get('error',{}).get('status') == 'NOT_FOUND':
            return None
        if data['name'] != url.split('/v1/')[1]:
            raise ValueError('wrong account')
        return data['fields']

    def enrollments(uid):
        result = query(f"""SELECT track_id, edition, enrolled_at FROM enrollment
                            WHERE learner_uid='{uid}' ORDER BY track_id,edition""")
        return [line.split('|') for line in result.splitlines()]

    def portable(uid):
        return json.loads(project(read, enrollments, uid))

    empty = {'enrollments': [], 'progress': None, 'profile': None}
    assert portable(users[2][0]) == empty
    assert portable(first)['profile'] is None
    preferences = [{'nickname':'Lúcia', 'avatar':2}, {'nickname':'Sol', 'avatar':1}]
    for (uid,token), row, prefs in zip(users, rows, preferences):
        url = FS+'/profiles/'+uid
        fields = {'nickname':{'stringValue':prefs['nickname']},'avatar':{'integerValue':str(prefs['avatar'])}}
        request(FS+':commit', 'POST', {'writes':[{
            'update':{'name':url.split('/v1/')[1], 'fields':fields}, 'currentDocument':{'exists':False}
        }]}, 'owner')
        request(url, token=token, expect=(403,))
        data = portable(uid)
        assert data['profile'] == prefs and len(data['enrollments']) == 1
        entry = data['enrollments'][0]
        assert [entry['track'],entry['edition'],datetime.fromisoformat(entry['enrolledAt'])] == expected[uid]
        assert data['progress']['edition'] == row['edition']
        units = data['progress']['units']
        for area, states in row['areas'].items():
            saved = ''.join(str(units.get(f'{area[1:]}.{step:02d}',0)) for step in range(1,len(states)))
            assert saved+str(units.get('P'+area[1:],0)) == states
        assert len(units) == sum(len(v)-v.count('0') for v in row['areas'].values())
        assert all(value not in json.dumps(data) for value in (uid,token,'generation','pilot_member'))

    def interrupted(collection, uid):
        if collection == 'profiles':
            raise PermissionError('denied')
        return read(collection,uid)
    try:
        project(interrupted, enrollments, first)
    except PermissionError:
        pass
    else:
        raise AssertionError('unavailable data exported as empty')
    print('Portability OK · two individual projections, 172 slots, synthetic preferences, absent vs denied')

    targets = ('progress','profiles')
    originals = {c:request(FS+'/'+c+'/'+first,token='owner') for c in targets}
    preserved = {c:request(FS+'/'+c+'/'+other,token='owner') for c in targets}
    second_copy = portable(other)
    lookup=AUTH+'accounts:lookup?key=demo-only'
    def member_exists():
        return query(f"SELECT count(*) FROM enrollment WHERE learner_uid='{first}'")=='1'
    def next_step():
        if member_exists():
            return 'enrollment'
        for collection in targets:
            if read(collection,first) is not None:
                return collection
        identity=request(lookup,'POST',{'idToken':first_token},expect=(200,400))
        if identity.get('error',{}).get('message')=='USER_NOT_FOUND':
            return 'complete'
        assert identity['users'][0]['localId']==first
        return 'identity'
    assert next_step()=='enrollment'
    query(f"DELETE FROM enrollment WHERE learner_uid='{first}'")
    # Discard job state and resume from what the two stores actually contain.
    assert next_step()=='progress'
    assert request(lookup,'POST',{'idToken':first_token})['users'][0]['localId']==first
    for collection, following in zip(targets, ('profiles','identity')):
        request(FS+'/'+collection+'/'+first,'DELETE',token='owner')
        assert next_step()==following
        assert request(lookup,'POST',{'idToken':first_token})['users'][0]['localId']==first
        doc = originals[collection]
        stale = {'update':{'name':doc['name'],'fields':doc['fields']}}
        request(FS+':commit','POST',{'writes':[stale]},first_token,expect=(403,))
        assert next_step()==following
        assert portable(first)=={**empty,'profile':preferences[0] if following=='profiles' else None}
    assert portable(other)==second_copy
    request(AUTH+'accounts:delete?key=demo-only','POST',{'idToken':first_token})
    assert request(lookup,'POST',{'idToken':first_token},expect=(400,))['error']['message']=='USER_NOT_FOUND'
    assert next_step()=='complete' and query('SELECT learner_uid FROM enrollment')==other
    assert all(request(FS+'/'+c+'/'+other,token='owner')==preserved[c] for c in targets)
    assert portable(first)==empty and portable(other)==second_copy
    assert request(lookup,'POST',{'idToken':other_token})['users'][0]['localId']==other
    print('Emulator-only erasure OK · three restart points, offline progress and profile replay denied, second profile intact')
