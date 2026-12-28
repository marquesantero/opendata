"""Temporary USB access to the local demo. Never starts a real Firebase session."""
from contextlib import contextmanager
from http.client import HTTPConnection, HTTPException
import os
import re
import signal
import subprocess
import sys
import time

PORT = 'tcp:19376'


def verify_preview():
    conn = HTTPConnection('127.0.0.1', 19376, timeout=3)
    try:
        conn.request('GET', '/pilot.js')
        reply = conn.getresponse()
        content = reply.read(1_000_000)
        if reply.status != 200 or not all(marker in content for marker in (
                b'Local preview only', b'var projectId = "demo-opendataacademy"',
                b'apiKey: "demo-only"', b'http://127.0.0.1:19376')):
            raise RuntimeError('A porta 19376 não contém a prévia com contas fictícias.')
    except (OSError, HTTPException):
        raise RuntimeError('Abra a prévia em outro terminal com make enrollment-preview.') from None
    finally:
        conn.close()


def adb(*args):
    env = {k: v for k, v in os.environ.items() if k in ('HOME', 'PATH', 'USER', 'LANG')}
    try:
        # With -H adb treats even loopback as remote and cannot start its local daemon.
        # The environment above excludes custom ADB server and transport settings.
        return subprocess.check_output(['adb', '-P', '5037', *args],
                                       env=env, text=True, stderr=subprocess.DEVNULL, timeout=8).strip()
    except FileNotFoundError:
        raise RuntimeError('O comando adb precisa estar no PATH.') from None
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
        raise RuntimeError('Confira se há apenas um Android por USB, desbloqueado e autorizado para depuração.') from None


def transport():
    devices = adb('devices', '-l').splitlines()[1:]
    if not any(line.strip() for line in devices):
        raise RuntimeError('O ADB não encontrou aparelhos. Confira o cabo de dados e a depuração USB.')
    if any('unauthorized' in line.split()[1:2] for line in devices):
        raise RuntimeError('Desbloqueie o Android e autorize a depuração USB neste computador.')
    serial = adb('-d', 'get-serialno')
    for line in devices:
        fields = line.split()
        if serial and serial != 'unknown' and fields[:2] == [serial, 'device']:
            for item in fields[2:]:
                if re.fullmatch(r'transport_id:[0-9]+', item):
                    return item.split(':')[1]
    raise RuntimeError('Não foi possível identificar o aparelho USB autorizado.')


def mapping(target, port=PORT):
    for line in adb('-t', target, 'reverse', '--list').splitlines():
        fields = line.split()
        if len(fields) >= 2 and fields[-2] == port:
            return fields[-1]
    return None


@contextmanager
def usb_forward(target, port):
    """Use a confirmed device and an already bound loopback listener."""
    if port not in (PORT, 'tcp:19378'):
        raise RuntimeError('Porta fora do ensaio.')
    if mapping(target, port) is not None:
        raise RuntimeError('Porta já ocupada no Android. O vínculo atual foi preservado.')
    adb('-t', target, 'reverse', '--no-rebind', port, port)
    try:
        if mapping(target, port) != port:
            raise RuntimeError('O Android não confirmou a conexão USB.')
        yield target
    finally:
        if mapping(target, port) == port:
            adb('-t', target, 'reverse', '--remove', port)
            if mapping(target, port) == port:
                raise RuntimeError('Confira o encaminhamento USB antes de encerrar o teste.')


@contextmanager
def link():
    verify_preview()
    with usb_forward(transport(), PORT) as target:
        yield target


def main():
    stop = False
    def finish(*_):
        nonlocal stop
        stop = True
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP):
        signal.signal(sig, finish)
    with link() as target:
        print('Abra http://127.0.0.1:19376 no Android. Use apenas as contas fictícias.\n'
              'Ctrl+C encerra a conexão. Duração máxima de 45 minutos.', flush=True)
        deadline = time.monotonic() + 2700
        while not stop and time.monotonic() < deadline:
            time.sleep(3)
            if mapping(target) != PORT:
                raise RuntimeError('A conexão USB mudou. Teste interrompido.')
            verify_preview()
    print('Conexão da prévia encerrada.')


if __name__ == '__main__':
    try:
        main()
    except RuntimeError as error:
        sys.exit(str(error))
