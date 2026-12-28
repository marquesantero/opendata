"""Read-only, single-owner rehearsal, with no SQL invitations or cloud writes to learner data."""
from contextlib import nullcontext
import hashlib
import signal
import sys
import time
from getpass import getpass
from urllib.error import HTTPError
from live_pair import (PROJECT, ROOT, RULES, LOCKED, admin, check, current, pair, publish,
                       rules_cases, spark, sql, verify)
from live_pilot import HOST, PrivatePage, ThreadingHTTPServer, build, local_domain
from pilot_rules import render_restore
from android_preview import mapping, transport, usb_forward


class AndroidDisconnected(Exception):
    """The device session ended and the closed state was verified."""


def unchanged_marker(uid):
    path='firestore.googleapis.com/v1/'+ROOT+'/databases/(default)/documents/progress/'+uid
    doc=admin(path+'?mask.fieldPaths=revision')
    return (doc['updateTime'],int(doc['fields']['revision']['integerValue']))


def simulate(ids,expires):
    source=render_restore(ids[0],expires)
    cases=rules_cases(ids,expires)
    for case in cases:
        auth=case['request'].get('auth')
        if '/documents/profiles' in case['request']['path'] or (auth and auth['uid']!=ids[0]):
            case['expectation']='DENY'
    from copy import deepcopy
    for method in ('delete','create','update'):
        negative=deepcopy(cases[0])
        negative['expectation']='DENY'
        negative['request']['method']=method
        cases.append(negative)
    response=admin(RULES+ROOT+':test',{'source':{'files':[{'name':'firestore.rules','content':source}]},
                                       'testSuite':{'testCases':cases}})
    check(not response.get('issues') and [r.get('state') for r in response.get('testResults',[])]==
          ['SUCCESS']*len(cases),'read-only simulation')
    print('Firebase Rules simulator ·',len(cases),'checks passed')
    return source


def no_invitations():
    check(not sql('query Locked { pilotMembers(limit:1){ expiresAt } }')['pilotMembers'],'active invitations')


def lock_again(previous,candidate):
    name,source=current()
    if source==LOCKED:
        return
    check(source==candidate and previous.startswith(ROOT+'/rulesets/'),'unrelated release')
    admin(RULES+ROOT+'/releases/cloud.firestore',
          {'release':{'name':ROOT+'/releases/cloud.firestore','rulesetName':previous},
           'updateMask':'rulesetName'},'PATCH')
    check(current()==(previous,LOCKED),'restore closed rules')
    print('Firestore · closed baseline restored')


def launch(emails, *, android=False, interrupt=False):
    target = transport() if android else None
    port = 'tcp:19378'
    if android:
        check(mapping(target, port) is None, 'USB port in use')
    verify()
    ids=pair(emails)
    check(len(ids)==2,'both approved accounts required')
    no_invitations()
    previous,source=current()
    check(source==LOCKED,'not closed')
    markers=[unchanged_marker(uid) for uid in ids]
    usb_interrupted=False
    with ThreadingHTTPServer((HOST,19378),PrivatePage) as server:
        server.assets=build(hashlib.sha256(ids[0].encode()).hexdigest(),restore_only=True,interrupt=interrupt)
        server.timeout=1
        end=int(time.time())+1200
        candidate=simulate(ids,end*1000)
        def stop(*_):
            raise KeyboardInterrupt
        signal.signal(signal.SIGTERM,stop)
        signal.signal(signal.SIGHUP,stop)
        try:
            local_domain(True)
            publish(candidate,previous)
            try:
                with usb_forward(target, port) if android else nullcontext():
                    print('Read-only profile · http://127.0.0.1:19378/navegacao.html#/pt/learning',flush=True)
                    probe = time.monotonic()
                    while time.time()<end:
                        if android and time.monotonic()>=probe:
                            if mapping(target, port)!=port:
                                raise RuntimeError('USB link lost')
                            probe = time.monotonic()+5
                        server.handle_request()
            except RuntimeError:
                if not android:
                    raise
                # adb cannot list or remove a mapping once the cable is gone.
                # Still verify both cloud documents after closing the window.
                usb_interrupted=True
                print('USB connection interrupted. Closing read-only access.',flush=True)
        except KeyboardInterrupt:
            pass
        finally:
            try:
                lock_again(previous,candidate)
            finally:
                local_domain(False)
    no_invitations()
    check(markers==[unchanged_marker(uid) for uid in ids],'remote revision or timestamp changed')
    print('Both remote revisions and update times unchanged · zero SQL invitations')
    spark()
    if usb_interrupted:
        verify()
        raise AndroidDisconnected()


if __name__=='__main__':
    try:
        args=sys.argv[1:]
        check(len(args)==len(set(args)) and set(args)<={'--android','--interrupt'},'invalid restore options')
        launch([getpass('Approved email (hidden): ') if sys.stdin.isatty() else sys.stdin.readline()
                for _ in range(2)], android='--android' in args, interrupt='--interrupt' in args)
    except AndroidDisconnected:
        sys.exit('Android session interrupted. Verified locked rules, closed domain, unchanged progress and billing disabled.')
    except Exception as err:
        reason=str(err) if type(err) is ValueError else type(err).__name__
        if isinstance(err,HTTPError):
            reason+=' '+str(err.code)
        sys.exit('Rehearsal stopped. Check closed rules and local domain · '+reason)
