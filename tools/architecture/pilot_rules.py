"""Render the two-account rehearsal policy. Only digests go into the ruleset."""
import hashlib
from pathlib import Path
import re

TEMPLATE=Path(__file__).with_name('firestore.rules')


def render_pair(uids,expires_ms,*,emulated=False,sync_only=False):
    if len(uids)!=2 or len(set(uids))!=2 or not all(re.fullmatch(r'[A-Za-z0-9_-]{1,128}',x) for x in uids):
        raise ValueError('two distinct test users required')
    if type(expires_ms)!=int or not 0<expires_ms<2**53:
        raise ValueError('expiry')
    hashes=sorted(hashlib.sha256(x.encode()).hexdigest() for x in uids)
    source=TEMPLATE.read_text()
    for before,after in [
        (source.splitlines()[0],'// Two-account rehearsal. No client may manage invitations.'),
        ("return 'off';","return 'pilot';"),('return 0;',f'return {expires_ms};'),
        ("uid in ['student-A', 'student-B']",f'hashing.sha256(uid).toHexString().lower() in {hashes!r}'),
        ("'demo-opendataacademy'","'demo-opendataacademy'" if emulated else "'opendataacademy'")]:
        if source.count(before)!=1:
            raise ValueError('template drift')
        source=source.replace(before,after)
    if sync_only:
        # A synchronization rehearsal never needs to erase either document.
        if source.count('allow get, delete: if owner(uid);') != 2:
            raise ValueError('sync policy drift')
        source=source.replace('allow get, delete: if owner(uid);','allow get: if owner(uid);')
    return source


def render_restore(uid,expires_ms,*,emulated=False):
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,128}',uid) or type(expires_ms)!=int or not 0<expires_ms<2**53:
        raise ValueError('recovery target')
    project='demo-opendataacademy' if emulated else 'opendataacademy'
    digest=hashlib.sha256(uid.encode()).hexdigest()
    return f"""rules_version = '2';
service cloud.firestore {{
  match /databases/{{database}}/documents {{
    match /progress/{{uid}} {{
      allow get: if request.time.toMillis() < {expires_ms}
        && request.auth != null && request.auth.uid == uid
        && request.auth.token.aud == '{project}'
        && request.auth.token.email_verified == true
        && request.auth.token.firebase.sign_in_provider == 'google.com'
        && hashing.sha256(uid).toHexString().lower() == '{digest}';
    }}
  }}
}}"""
