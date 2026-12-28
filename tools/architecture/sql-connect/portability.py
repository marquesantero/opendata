"""Account data projection for the isolated recovery rehearsal. No network client."""
import json
import re
from datetime import datetime


def project(read, enrollment, uid):
    """Export one account or fail. Only an explicit absence counts as missing."""
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,128}', uid):
        raise ValueError('invalid local identity')
    records = enrollment(uid)
    for track, edition, when in records:
        if (track != 'data-engineering' or edition != '2026.12' or
                datetime.fromisoformat(when).tzinfo is None):
            raise ValueError('unexpected enrollment')
    profile = read('profiles', uid)
    if profile is not None:
        nickname = profile['nickname']['stringValue']
        avatar = profile['avatar']['integerValue']
        if (set(profile) != {'nickname', 'avatar'} or not isinstance(nickname, str)
                or len(nickname.encode('utf-16-le')) > 64 or re.search(r'[\x00-\x1f\x7f]', nickname)
                or avatar not in ('-1', '0', '1', '2')):
            raise ValueError('invalid preferences')
        profile = {'nickname': nickname, 'avatar': int(avatar)}
    progress = read('progress', uid)
    if progress is not None:
        fields = progress['areas']['mapValue']['fields']
        if (progress['schemaVersion']['integerValue'] != '1' or
                progress['catalogVersion']['stringValue'] != '2026.12' or
                set(fields) != {f'a{i:02d}' for i in range(1, 13)}):
            raise ValueError('unknown progress format')
        marks = {}
        for area, field in fields.items():
            states = field['stringValue']
            if not re.fullmatch('[0-3]{9}' if area == 'a03' else '[0-3]{7}', states):
                raise ValueError('invalid lesson states')
            for step, state in enumerate(states, 1):
                unit = 'P'+area[1:] if step == len(states) else f'{area[1:]}.{step:02d}'
                if state != '0':
                    marks[unit] = int(state)
        progress = {'edition': '2026.12', 'units': marks}
    return json.dumps({
        'profile': profile, 'progress': progress,
        'enrollments': [{'track': t, 'edition': e, 'enrolledAt': d} for t, e, d in records]
    }, ensure_ascii=False, sort_keys=True, allow_nan=False)
