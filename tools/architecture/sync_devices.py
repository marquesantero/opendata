"""Short, operator-attended desktop/Android pilot. No automatic learner writes."""
from contextlib import ExitStack
from getpass import getpass
import hashlib
from selectors import DefaultSelector, EVENT_READ
import signal
import sys
import time

from android_preview import mapping, transport, usb_forward
from live_pair import check, check_active, close, invite, pair, verify
from live_pilot import HOST, PORT, PrivatePage, ThreadingHTTPServer, build, local_domain
from restore_device import no_invitations
from snapshot import capture

PHONE = 'tcp:19378'


def compare(before, after):
    for old, new in zip(before, after, strict=True):
        check(all(old[k] == new[k] for k in ('track', 'edition', 'enrolled')), 'enrollment changed')
        check(new['revision'] >= old['revision'], 'revision decreased')
        check(all(x <= y for key, marks in old['areas'].items()
                  for x, y in zip(marks, new['areas'][key], strict=True)), 'previous mark lost')


def serve(target, servers, deadline, stopped):
    with DefaultSelector() as selector:
        for server in servers:
            selector.register(server, EVENT_READ)
        probe = 0
        while not stopped() and time.time() < deadline:
            if time.monotonic() >= probe:
                check(mapping(target, PHONE) == PHONE, 'USB interrupted')
                probe = time.monotonic() + 4
            for key, _ in selector.select(1):
                key.fileobj.handle_request()


def run(emails, *, collision=False):
    stop = False
    def finish(*_):
        nonlocal stop
        stop = True
    for sig in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
        signal.signal(sig, finish)
    target = transport()
    check(mapping(target, PHONE) is None, 'USB port in use')
    verify()
    ids = pair(emails)
    check(len(ids) == 2, 'two verified accounts required')
    before, _ = capture(ids)
    digest = hashlib.sha256(ids[0].encode()).hexdigest()
    with ExitStack() as stack:
        servers = []
        for port, expected in ((PORT, None), (19378, digest)):
            server = stack.enter_context(ThreadingHTTPServer((HOST, port), PrivatePage))
            server.timeout = 1
            if collision:
                server.assets = build(digest, collision='pause' if port == 19378 else 'discard')
            else:
                server.assets = build(expected)
            servers.append(server)
        check(not stop and mapping(target, PHONE) is None, 'device unavailable')
        try:
            local_domain(True)
            check(not stop and mapping(target, PHONE) is None, 'device unavailable')
            invite(ids, sync_only=True)
            try:
                deadline = check_active(ids, sync_only=True)
                check(not stop, 'interrupted')
                with usb_forward(target, PHONE):
                    print('Ready · desktop 19377 · Android 19378 · until',
                          time.strftime('%H:%M:%S %Z', time.localtime(deadline)), flush=True)
                    serve(target, servers, deadline, lambda: stop)
            finally:
                close(ids)
        finally:
            local_domain(False)
            verify()
            no_invitations()
            after, _ = capture(ids)
            compare(before, after)
            print('Closed · enrollments and prior progress preserved · revisions',
                  *[row['revision'] for row in after], flush=True)


if __name__ == '__main__':
    try:
        check(sys.argv[1:] in ([], ['--collision']), 'optional --collision only')
        run([getpass('Approved email (phone first): ') if sys.stdin.isatty() else sys.stdin.readline()
             for _ in range(2)], collision=bool(sys.argv[1:]))
    except Exception as error:
        reason = str(error) if type(error) is ValueError else type(error).__name__
        sys.exit('Stopped · verify access closure · ' + reason)
