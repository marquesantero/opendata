"""Only used in the temporary loopback namespace of check.py --courses."""
from pathlib import Path
from collections import Counter
import json
import subprocess

from check_stack import FS, request, PROJECT

# Two editions of the same course and an unrelated course reuse 01.01.
SCOPES = (('data-engineering', '2026.12'), ('data-engineering', '2027.01'), ('analytics', '2026.12'))


def connector():
    file = Path('dataconnect/pilot/operations.gql')
    original = file.read_text()
    assert PROJECT == 'demo-opendataacademy' and Path.cwd().name.startswith('oda-connect-')
    for i, (course, edition) in enumerate(SCOPES[1:], 1):
        text = original.replace('"data-engineering"', json.dumps(course)).replace('"2026.12"', json.dumps(edition))
        for name in ('query MyEnrollment', 'mutation Enroll', 'mutation Withdraw'):
            text = text.replace(name, name + str(i))
        with file.open('a') as f:
            f.write('\n' + text)


def scoped_rules(rules):
    assert PROJECT == 'demo-opendataacademy'
    block = """
    match /students/{uid}/courses/{course}/editions/{edition} {
      function allowed() {
        return owner(uid) && ((course == 'data-engineering' && edition in ['2026.12','2027.01'])
          || (course == 'analytics' && edition == '2026.12'));
      }
      function valid(d) {
        return d.keys().hasOnly(['course','edition','revision','checks','unit','activity','generation'])
          && d.course == course && d.edition == edition && d.revision is int
          && d.generation is string && d.generation.matches('^[a-z0-9]{16}$')
          && d.unit == '01.01' && d.activity in ['checkout','equal','bookings','revenue']
          && d.checks is string && ((course == 'data-engineering' && edition == '2026.12')
            ? d.checks.matches('^[01]{4}$') : d.checks.matches('^[01]{6}$'));
      }
      allow get, delete: if allowed();
      allow create: if allowed() && valid(request.resource.data) && request.resource.data.revision == 1;
      allow update: if allowed() && valid(request.resource.data)
        && request.resource.data.generation == resource.data.generation
        && request.resource.data.revision == resource.data.revision + 1;
    }
"""
    assert rules.count('match /profiles/{uid}') == 1
    return rules.replace('match /profiles/{uid}', block + '    match /profiles/{uid}')


def exercise(users, call, pg):
    summaries = json.loads(subprocess.check_output([
        'node',Path(__file__).with_name('course-checkpoint.mjs'),json.dumps(SCOPES)]))
    assert all(set(x)=={'course','edition','unit','activity','checks'} for x in summaries)
    (alice, a), (bob, b), (_, outsider) = users
    sql = Counter()
    fs = Counter()

    def enrollment(token, i, op='MyEnrollment', args=None, denied=False):
        result = call(token, op + (str(i) if i else ''), args, denied=denied)
        sql['denied' if denied else 'queries' if op == 'MyEnrollment' else 'mutations'] += 1
        return result

    def ref(uid, i):
        course, edition = SCOPES[i]
        return f'{FS}/students/{uid}/courses/{course}/editions/{edition}'

    def transfer(path, token, method='GET', body=None, code=200):
        result = request(path, method, body, token, (code,))
        fs[method if code == 200 else 'missing' if code == 404 else 'denied'] += 1
        return result

    def record(i, revision=1, checks=None, generation='a'*16):
        strings = {**summaries[i], 'generation':generation}
        if checks is not None:
            strings['checks'] = checks
        return {'fields': {**{k:{'stringValue':v} for k,v in strings.items()},
                           'revision':{'integerValue':str(revision)}}}

    for i, scope in enumerate(SCOPES):
        enrollment(outsider, i, denied=True)
        enrollment(a, i, 'Enroll')
        row = enrollment(a, i)['enrollment']
        assert (row['trackId'], row['edition']) == scope
        assert enrollment(b, i)['enrollment'] is None
        transfer(ref(alice, i), a, 'PATCH', record(i))
    enrollment(b, 0, 'Enroll')
    transfer(ref(bob, 0), b, 'PATCH', record(0, checks='0100'))
    doc = ref(alice, 0)
    for token in (b, outsider):
        for method in ('GET','PATCH','DELETE'):
            transfer(doc,token,method,record(0,2) if method=='PATCH' else None,403)
    transfer(doc.rsplit('/',1)[0],a,code=403)
    transfer(doc,a,'PATCH',record(1,2),403)
    transfer(doc,a,'PATCH',record(0,2,'110000'),403)
    wrong = record(0,2)
    wrong['fields']['draft'] = {'stringValue':'private'}
    transfer(doc,a,'PATCH',wrong,403)
    transfer(doc,a,'PATCH',record(0,2,'1100'))
    transfer(doc,a,'PATCH',record(0,2,'1010'),403)
    assert transfer(doc,a)['fields']==record(0,2,'1100')['fields']
    old = {'enrolledAt':enrollment(a,1)['enrollment']['enrolledAt']}
    assert enrollment(b,1,'Withdraw',old)['enrollment_deleteMany']==0
    assert enrollment(a,1,'Withdraw',old)['enrollment_deleteMany']==1
    assert enrollment(a,1)['enrollment'] is None
    assert enrollment(a,0)['enrollment'] and enrollment(a,2)['enrollment']
    # Withdrawal does not delete study history. A separate, explicit deletion does.
    assert transfer(ref(alice,1),a)['fields']==record(1)['fields']
    transfer(ref(alice,1),a,'DELETE')
    transfer(ref(alice,1),a,code=404)
    transfer(ref(alice,1),a,'PATCH',record(1,2),403)
    assert transfer(ref(bob,0),b)['fields']==record(0,checks='0100')['fields']
    assert transfer(ref(alice,2),a)['fields']==record(2)['fields']
    sizes=[len(json.dumps(record(i)['fields'],separators=(',',':')).encode()) for i in range(3)]
    assert max(sizes)<512 and fs['PATCH']==5 and fs['GET']==4 and fs['DELETE']==1
    pg_bytes=subprocess.check_output([pg/'psql','-X','-h',str(Path.cwd()),'-d','academy','-Atc',
        'SELECT count(*),sum(pg_column_size(e)) FROM enrollment e'],text=True).strip()
    assert pg_bytes.split('|')[0]=='3'
    print('PostgreSQL · retained rows | bytes without indexes:', pg_bytes,flush=True)
    print('Courses · SQL Connect operations', dict(sql), '· Firestore requests',dict(fs),
          '· serialized field bytes',sizes,flush=True)
