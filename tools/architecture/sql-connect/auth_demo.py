"""Fixtures only for the offline demo. Never rewrite the deployable policy."""
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlencode

from check_stack import AUTH, PROJECT, request, local_rules


def demo_policy(source, count):
    needle = "auth.token.firebase.sign_in_provider == 'google.com'"
    prefix = 'request.' if count == 1 else ''
    if PROJECT != 'demo-opendataacademy' or source.count(prefix + needle) != count:
        raise ValueError('Unexpected demo policy')
    return source.replace(prefix + needle, '(' + ' || '.join(
        f"{prefix}auth.token.firebase.sign_in_provider == '{provider}'"
        for provider in ('google.com', 'microsoft.com', 'github.com', 'password')) + ')')


def connector():
    path = Path('dataconnect/pilot/operations.gql').resolve()
    if path.parent.parent.parent != Path.home() or not Path.home().name.startswith('oda-connect-'):
        raise ValueError('Expected a temporary connector')
    path.write_text(demo_policy(path.read_text(), 3))


def accounts(users, sql, call):
    # Bind the fictional providers explicitly with the current owner's token.
    for (uid, token), name, provider in zip(users, ('first','second'), ('microsoft.com','github.com')):
        claims = json.dumps({'sub':name,'email':name+'@example.invalid','email_verified':True})
        result = request(AUTH+'accounts:signInWithIdp?key=demo-only', 'POST', {
            'postBody':urlencode({'providerId':provider,'id_token':claims}), 'idToken':token,
            'requestUri':'http://127.0.0.1','returnSecureToken':True})
        assert result['localId'] == uid and result['emailVerified']
    password = request(AUTH+'accounts:signUp?key=demo-only', 'POST', {
        'email':'aluno@example.invalid','password':'Demo-12345','returnSecureToken':True})
    uid = password['localId']
    assert re.fullmatch(r'[A-Za-z0-9_-]{1,128}', uid)
    sql("UPDATE pilot_member SET expires_at=now()+interval '1 day'")
    sql(f"INSERT INTO pilot_member (learner_uid, expires_at) VALUES ('{uid}', now()+interval '1 day')")
    for op, args in [('MyEnrollment',{}), ('Enroll',{}), ('Withdraw',{'enrolledAt':'2026-01-01T00:00:00Z'})]:
        call(password['idToken'],op,args,denied=True)
    rules = demo_policy(local_rules(users), 1)
    needle = 'hashing.sha256(uid).toHexString().lower() in ['
    assert rules.count(needle) == 1 and "'demo-opendataacademy'" in rules
    digest = hashlib.sha256(uid.encode()).hexdigest()
    return rules.replace(needle, needle + repr(digest) + ', '), (uid, password['idToken'])
