"""Minimize a closed two-person pilot into a single-use recovery exercise."""
from datetime import datetime, timezone
import json
import re
import subprocess
import sys
from getpass import getpass
from pathlib import Path


def validate(rows):
    if not isinstance(rows,list) or len(rows)!=2:
        raise ValueError('expected two rows')
    for row in rows:
        if set(row)!={'track','edition','enrolled','areas','revision'}:
            raise ValueError('unexpected data')
        if (row['track']!='data-engineering' or row['edition']!='2026.12' or
            type(row['revision'])!=int or row['revision']<1 or
            datetime.fromisoformat(row['enrolled']).tzinfo is None):
            raise ValueError('invalid snapshot')
        areas=row['areas']
        if set(areas)!={f'a{i:02d}' for i in range(1,13)} or not all(
                re.fullmatch('[0-3]{9}' if key=='a03' else '[0-3]{7}',v) for key,v in areas.items()):
            raise ValueError('invalid lesson marks')
    return rows


def capture(ids):
    from live_pair import ROOT, admin, sql, check
    result=sql('''query Export($ids:[String!]!) {
      enrollments(where:{learnerUid:{in:$ids}}, limit:3){ learnerUid trackId edition enrolledAt }
      pilotMembers(limit:1){ expiresAt }
    }''',ids=ids)
    check(not result['pilotMembers'] and len(result['enrollments'])==2,'closed pair required')
    by_id={r['learnerUid']:r for r in result['enrollments']}
    base=ROOT+'/databases/(default)/documents'
    paths=[base+'/progress/'+uid for uid in ids]
    read=admin('firestore.googleapis.com/v1/'+base+':batchGet',{
        'documents':paths,'mask':{'fieldPaths':['areas','revision','schemaVersion','catalogVersion']}})
    docs={v['found']['name']:v['found'] for v in read}
    rows=[]
    for uid,path in zip(ids,paths):
        row=by_id[uid]
        fields=docs[path]['fields']
        # This rehearsal intentionally projects only the 86 original Engineering slots.
        check(fields['schemaVersion']['integerValue'] in ('1','3','4') and
              fields['catalogVersion']['stringValue']==row['edition'],'unsupported document version')
        rows.append({'track':row['trackId'],'edition':row['edition'],
                     'enrolled':datetime.fromisoformat(row['enrolledAt']).astimezone(timezone.utc).isoformat(),
                     'revision':int(fields['revision']['integerValue']),
                     'areas':{k:v['stringValue'] for k,v in fields['areas']['mapValue']['fields'].items()}})
    return validate(rows),[docs[path]['updateTime'] for path in paths]


def run(rows):
    subprocess.run([sys.executable,Path(__file__).parent/'sql-connect/check.py','--snapshot'],
                   input=json.dumps(validate(rows)).encode(),check=True,timeout=180)


def sample():
    return [{'track':'data-engineering','edition':'2026.12','enrolled':f'2026-12-0{i+1}T10:00:00+00:00',
             'revision':i+1,'areas':{f'a{k:02d}':''.join(str((i+k+j)%4) for j in range(9 if k==3 else 7))
                                     for k in range(1,13)}} for i in range(2)]


if __name__=='__main__':
    if sys.argv[1:]==['demo']:
        run(sample())
    elif sys.argv[1:]==['closed-pair']:
        from live_pair import pair, verify, check, spark
        try:
            verify()
            ids=pair([getpass('Approved email (hidden): ') if sys.stdin.isatty() else sys.stdin.readline()
                      for _ in range(2)])
            check(len(ids)==2,'two verified profiles required')
            rows,versions=capture(ids)
            run(rows)
            check((rows,versions)==capture(ids),'snapshot changed during rehearsal')
            spark()
            print('Cloud comparison OK · exact values and update times preserved')
        except Exception as error:
            sys.exit('Snapshot stopped · '+type(error).__name__)
    else:
        sys.exit('Use demo or closed-pair')
