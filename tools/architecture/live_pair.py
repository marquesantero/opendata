"""Two verified Google accounts, one short test. No email or token in files or CLI arguments."""
from datetime import datetime, timezone
from getpass import getpass
import re
import subprocess
import sys
import time
from urllib.error import HTTPError
from live_pilot import HERE, PROJECT, SERVICE_URL, admin, check, spark, verify
from pilot_rules import render_pair
from invitation_queries import STATE, STOP, INVITE

RULES='firebaserules.googleapis.com/v1/'
ROOT='projects/'+PROJECT
RELEASE=ROOT+'/releases/cloud.firestore'
LOCKED=(HERE/'firestore/locked.rules').read_text().strip()


def pair(emails):
    wanted=[e.strip().lower() for e in emails]
    check(len(wanted)==2 and len(set(wanted))==2 and all(re.fullmatch(r'[^@\s]+@[^@\s]+',e) for e in wanted),'emails')
    users=admin('identitytoolkit.googleapis.com/v1/'+ROOT+'/accounts:lookup',{'email':wanted}).get('users',[])
    found={}
    for u in users:
        email=u['email'].lower()
        check(email in wanted and email not in found and not u.get('disabled') and u.get('emailVerified') is True
              and u.get('lastLoginAt') and any(p['providerId']=='google.com' and p.get('email','').lower()==email
              for p in u['providerUserInfo']),'verified Google identity')
        found[email]=u['localId']
    print(f'Google verified · {len(found)}/2',flush=True)
    if len(found)<2:
        return []
    ids=[found[email] for email in wanted]
    check(len(set(ids))==2 and all(re.fullmatch(r'[a-zA-Z0-9_-]{1,128}',x) for x in ids),'invalid UID')
    return ids


def sql(query,**variables):
    result=admin(SERVICE_URL+':executeGraphql',{'query':query,'variables':variables})
    check(not result.get('errors') and 'data' in result,'SQL response')
    return result['data']


def records(ids):
    data=sql(STATE,ids=ids)
    members=data['pilotMembers']
    check(all(row['learnerUid'] in ids for row in members+data['enrollments']),'unexpected owner')
    print('Invitations ·',len(members),'· enrollments ·',len(data['enrollments']),flush=True)
    return members


def current():
    name=admin(RULES+RELEASE)['rulesetName']
    check(name.startswith(ROOT+'/rulesets/'),'rules target')
    files=admin(RULES+name)['source']['files']
    check(len(files)==1,'rules files')
    return name,files[0]['content'].strip()


def progress_counts(ids):
    """Report only per-profile totals. A missing document is distinct from an empty one."""
    for position,uid in enumerate(ids,1):
        path='firestore.googleapis.com/v1/'+ROOT+'/databases/(default)/documents/progress/'+uid
        try:
            fields=admin(path+'?mask.fieldPaths=revision&mask.fieldPaths=areas')['fields']
        except HTTPError as error:
            if error.code!=404:
                raise
            print('Profile',position,'· no cloud progress')
            continue
        values=fields['areas']['mapValue']['fields']
        check(set(values)=={f'a{i:02d}' for i in range(1,13)} and all(
            re.fullmatch(r'[0-3]{9}' if k=='a03' else r'[0-3]{7}',v['stringValue']) for k,v in values.items()),
              'invalid saved areas')
        counts=[sum(v['stringValue'].count(stage) for v in values.values()) for stage in '123']
        print('Profile',position,'· revision',int(fields['revision']['integerValue']),
              '· started, practiced, complete',*counts)


def rules_cases(ids,expires_ms,*,sync_only=False):
    """Simulated requests only, with positive controls for each owner."""
    cases=[]
    def add(uid,method,doc,allowed=False,*,expired=False,verified=True,provider='google.com'):
        when=expires_ms if expired else expires_ms-1000
        auth={'uid':uid,'token':{'aud':PROJECT,'email_verified':verified,
                                 'firebase':{'sign_in_provider':provider}}} if uid else None
        req={'auth':auth,'method':method,'path':'/databases/(default)/documents/progress'+('/'+doc if doc else ''),
             'time':datetime.fromtimestamp(when/1000,timezone.utc).isoformat().replace('+00:00','Z')}
        cases.append({'expectation':'ALLOW' if allowed else 'DENY','request':req})
    for i,uid in enumerate(ids):
        add(uid,'get',uid,True)
        add(uid,'get',ids[1-i])
        add(uid,'delete',ids[1-i])
        add(uid,'list','')
        add(uid,'get',uid,expired=True)
        add(uid,'get',uid,verified=False)
        add(uid,'get',uid,provider='password')
        add(None,'get',uid)
    # Same invitation, ownership, expiry and list restrictions for account preferences.
    cases += [{**case, 'request':{**case['request'],
               'path':case['request']['path'].replace('/documents/progress','/documents/profiles')}}
              for case in cases]
    if sync_only:
        # Each successful owner read must have a corresponding denied deletion.
        cases += [{'expectation':'DENY','request':{**case['request'],'method':'delete'}}
                  for case in cases if case['expectation']=='ALLOW' and case['request']['method']=='get']
    return cases


def check_active(ids,*,sync_only=False):
    members=records(ids)
    check({m['learnerUid'] for m in members}==set(ids),'missing invitation')
    deadlines={datetime.fromisoformat(m['expiresAt'].replace('Z','+00:00')).timestamp() for m in members}
    check(len(deadlines)==1,'different invitation deadlines')
    deadline=deadlines.pop()
    check(time.time()<deadline<=time.time()+1800,'inactive or extended invitation')
    expiry=int(deadline*1000)
    name,source=current()
    check(source==render_pair(ids,expiry,sync_only=sync_only).strip(),'rules differ from invited pair')
    cases=rules_cases(ids,expiry,sync_only=sync_only)
    result=admin(RULES+ROOT+':test',{'source':{'files':[{'name':'firestore.rules','content':source}]},
                                     'testSuite':{'testCases':cases}})
    check(not result.get('issues') and [r.get('state') for r in result.get('testResults',[])]==
          ['SUCCESS']*len(cases),'rules simulation')
    print('Firebase Rules simulator ·',len(cases),'checks passed, including both owners')
    from urllib.request import urlopen
    for path in ['progress','progress/probe-no-account','profiles','profiles/probe-no-account']:
        try:
            with urlopen('https://firestore.googleapis.com/v1/'+ROOT+'/databases/(default)/documents/'+path,
                         timeout=15):
                raise ValueError('anonymous access')
        except HTTPError as error:
            check(error.code==403,'unexpected guest response')
    check(current()[0]==name and time.time()<deadline,'release changed during test')
    print('Live Firestore · guest list and get denied (HTTP 403)')
    return deadline


def second_device(ids):
    import hashlib
    from live_pilot import AUTH, BASE, HOST, PrivatePage, ThreadingHTTPServer, build
    check(set(admin(AUTH)['authorizedDomains'])==BASE|{HOST},'loopback inactive')
    end=check_active(ids)
    expected=hashlib.sha256(ids[0].encode()).hexdigest()
    with ThreadingHTTPServer((HOST,19378),PrivatePage) as server:
        server.assets=build(expected)
        server.timeout=1
        print('Second device · first approved identity · http://127.0.0.1:19378/navegacao.html#/pt/learning',flush=True)
        try:
            while time.time()<end:
                server.handle_request()
        except KeyboardInterrupt:
            pass


def publish(source,previous):
    spark()
    new=admin(RULES+ROOT+'/rulesets',{'source':{'files':[{'name':'firestore.rules','content':source}]}})['name']
    check(new.startswith(ROOT+'/rulesets/') and current()[0]==previous,'unexpected release')
    admin(RULES+RELEASE,{'release':{'name':RELEASE,'rulesetName':new},'updateMask':'rulesetName'},'PATCH')
    check(current()==(new,source.strip()),'release mismatch')
    spark()


def close(ids):
    name,source=current()
    if source!=LOCKED:
        match=re.search(r'function expires\(\) \{ return ([0-9]+); \}',source)
        check(match and any(source==render_pair(ids,int(match[1]),sync_only=mode).strip()
                            for mode in (True,False)),'different release')
        publish(LOCKED,name)
    sql(STOP,ids=ids)
    check(not records(ids) and current()[1]==LOCKED,'incomplete close')
    print('Access closed. No enrollment, progress or Auth record deleted.')


def invite(ids,*,sync_only=False):
    verify(loopback=True)
    name,source=current()
    check(source==LOCKED and not records(ids),'not closed')
    check(not sql('query Before { pilotMembers(limit:1){ expiresAt } }')['pilotMembers'],'other invitations')
    expires=int(time.time())+1800
    iso=datetime.fromtimestamp(expires,timezone.utc).isoformat().replace('+00:00','Z')
    rules=render_pair(ids,expires*1000,sync_only=sync_only)
    spark()
    try:
        sql(INVITE,a=ids[0],b=ids[1],until=iso)
        members=records(ids)
        check({x['learnerUid'] for x in members}==set(ids) and all(
            datetime.fromisoformat(x['expiresAt'].replace('Z','+00:00')).timestamp()==expires for x in members),'invites')
        publish(rules,name)
        print('Two test accounts · until',iso)
    except BaseException:
        close(ids)
        raise


def main():
    check(sys.argv[1:] in (['status'],['invite'],['check'],['device'],['close']),'use status, invite, check, device or close')
    action=sys.argv[1]
    if action!='close':
        spark()
    emails=[getpass('Approved email (hidden): ') if sys.stdin.isatty() else sys.stdin.readline() for _ in range(2)]
    ids=pair(emails)
    if not ids:
        check(action=='status','waiting for both accounts')
    elif action=='device':
        second_device(ids)
    elif action=='check':
        check_active(ids)
        progress_counts(ids)
    elif action=='invite':
        invite(ids)
    elif action=='close':
        close(ids)
    else:
        records(ids)
    spark()


if __name__=='__main__':
    try:
        main()
    except (OSError,ValueError,KeyError,subprocess.SubprocessError) as e:
        reason=str(e) if type(e)==ValueError else type(e).__name__
        if isinstance(e,HTTPError):
            reason+=' '+str(e.code)
        sys.exit('Check invitations and release · '+reason)
