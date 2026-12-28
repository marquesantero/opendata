"""Disposable PostgreSQL and three NATS JetStream processes. Only lab.py launches this."""
import asyncio
from contextlib import ExitStack, contextmanager
import csv
import json
import os
from pathlib import Path
import secrets
import signal
import socket
import subprocess
import sys
import time

import nats
from nats.js.api import AckPolicy, ConsumerConfig, StorageType
import psycopg
from psycopg import sql

HERE = Path(__file__).resolve().parent
ROOT = Path.cwd()
NODES = ("east", "west", "north")
URLS = {k: f"nats://127.0.0.1:{4222+i}" for i, k in enumerate(NODES)}
ROUTES = {k: f"nats://127.0.0.1:{6222+i}" for i, k in enumerate(NODES)}
PASSWORDS = {k: secrets.token_hex(24) for k in ("operator", "station", "audit", "settlement")}
ROLES = ("audit", "settlement", "publisher", "analyst")


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def stop(process):
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=6)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


@contextmanager
def database(pg):
    data = ROOT / "pg"
    passwords = {r: secrets.token_hex(24) for r in ("owner", *ROLES)}
    pwfile = ROOT / "bootstrap.pw"
    pwfile.write_text(passwords["owner"] + "\n")
    subprocess.run([pg / "initdb", "-D", data, "-U", "owner", "--no-locale", "--encoding=UTF8",
                    "--auth-local=scram-sha-256", "--auth-host=reject", "--pwfile", pwfile],
                   check=True, stdout=subprocess.DEVNULL, timeout=30)
    pwfile.unlink()
    def credentials(role):
        return dict(host=str(ROOT), dbname="postgres", user=role, password=passwords[role], connect_timeout=3)
    with (ROOT / "pg.log").open("w") as log:
        process = subprocess.Popen([pg / "postgres", "-D", data, "-k", str(ROOT), "-h", "",
                                    "-c", "shared_buffers=24MB", "-c", "max_connections=20"],
                                   stdout=log, stderr=log)
        try:
            for _ in range(100):
                require(process.poll() is None, "PostgreSQL startup failed")
                try:
                    conn = psycopg.connect(**credentials("owner"), autocommit=True)
                    break
                except psycopg.OperationalError:
                    time.sleep(.1)
            else:
                raise RuntimeError("PostgreSQL timeout")
            with conn:
                for role in ROLES:
                    conn.execute(sql.SQL("CREATE ROLE {} LOGIN PASSWORD {}").format(
                        sql.Identifier(role), sql.Literal(passwords[role])))
                conn.execute((HERE / "access.sql").read_text())
                yield conn, credentials
        finally:
            stop(process)


def launch(binary, name, stack):
    users = []
    for role, password in PASSWORDS.items():
        user = dict(user=role, password=password)
        if role != "operator":
            permitted = ["giro.trips"] if role == "station" else [
                "$JS.API.CONSUMER.MSG.NEXT.TRIPS." + role, "$JS.ACK.TRIPS." + role + ".>"]
            user["permissions"] = {"publish": permitted, "subscribe": ["_INBOX." + role + ".>"]}
        users.append(user)
    conf = dict(server_name=name, listen=URLS[name].split("//")[1],
                jetstream=dict(store_dir=str(ROOT / name), max_file_store=64*1024**2, max_memory_store=16*1024**2),
                cluster=dict(name="GIRO", listen=ROUTES[name].split("//")[1],
                             routes=[url for node, url in ROUTES.items() if node != name]),
                authorization=dict(users=users))
    path = ROOT / (name + ".conf")
    path.write_text(json.dumps(conf))
    log = stack.enter_context((ROOT / (name + ".log")).open("a"))
    proc = subprocess.Popen([binary, "-c", path], stdout=log, stderr=log)
    stack.callback(stop, proc)
    return proc


async def silent(_):
    pass


async def connect(role, nodes):
    return await nats.connect([URLS[n] for n in nodes], user=role, password=PASSWORDS[role],
                              error_cb=silent, allow_reconnect=False, inbox_prefix="_INBOX." + role, connect_timeout=1)


async def eventually(action, label, seconds=25):
    deadline = time.monotonic() + seconds
    last = None
    while time.monotonic() < deadline:
        try:
            value = await action()
            if value:
                return value
        except (nats.errors.Error, nats.js.errors.Error, OSError, TimeoutError) as error:
            last = error
        await asyncio.sleep(.25)
    raise RuntimeError("Timeout: " + label) from last


async def inspect_stream(nodes, count):
    nc = await connect("operator", nodes)
    try:
        info = await nc.jetstream(timeout=2).stream_info("TRIPS")
        cluster = info.cluster
        current = {cluster.leader} | {p.name for p in (cluster.replicas or []) if p.current and not p.offline and not p.lag}
        if cluster.leader in nodes and set(nodes) <= current and info.state.messages == count:
            return cluster.leader
    finally:
        await nc.close()


async def create():
    nc = await connect("operator", NODES)
    try:
        js = nc.jetstream(timeout=2)
        await js.add_stream(name="TRIPS", subjects=["giro.trips"], storage=StorageType.FILE,
                            num_replicas=3, max_bytes=1024*1024)
        return True
    finally:
        await nc.close()


async def publish(nc, event, seq, timeout=3):
    # The transport ID covers one send, independent of the trip/version business key.
    return await nc.jetstream().publish("giro.trips", json.dumps(event).encode(),
                                       headers={"Nats-Msg-Id": "event-" + str(seq)}, timeout=timeout)


async def emit(nodes, events, offset):
    nc = await connect("station", nodes)
    try:
        for seq, event in enumerate(events, offset+1):
            ack = await eventually(lambda: publish(nc, event, seq), "publish " + str(seq), seconds=12)
            require(ack.seq == seq and ack.stream == "TRIPS", "missing publish ACK")
    finally:
        await nc.close()


async def verify_subjects():
    # Check both directions on this disposable cluster before any real case events.
    for role in ("station", "audit"):
        denied = asyncio.Event()
        async def on_error(error):
            if "permissions violation" in str(error).lower() and "giro.trips" in str(error):
                denied.set()
        nc = await nats.connect(list(URLS.values()), user=role, password=PASSWORDS[role],
                                error_cb=on_error, allow_reconnect=False, inbox_prefix="_INBOX." + role)
        try:
            if role == "station":
                await nc.subscribe("giro.trips")
            else:
                await nc.publish("giro.trips", b"blocked")
            await nc.flush(timeout=2)
            await asyncio.wait_for(denied.wait(), timeout=3)
        finally:
            await nc.close()
    return 2


async def ready_consumer(role):
    # A create request may have succeeded even if the reply timed out during election.
    nc = await connect("operator", NODES)
    try:
        js = nc.jetstream(timeout=5)
        try:
            info = await js.consumer_info("TRIPS", role)
        except nats.js.errors.NotFoundError:
            info = await js.add_consumer("TRIPS", config=ConsumerConfig(
                durable_name=role, ack_policy=AckPolicy.EXPLICIT, ack_wait=1.5,
                max_ack_pending=1, max_deliver=4, num_replicas=3))
        return info.cluster and info.cluster.leader and len(info.cluster.replicas or []) == 2 and all(
            peer.current and not peer.offline for peer in info.cluster.replicas)
    finally:
        await nc.close()


async def stream(binary, stack, events, scenario):
    failure = scenario in ("failure", "quorum")
    processes = {name: launch(binary, name, stack) for name in NODES}
    await asyncio.sleep(.5)
    require(all(p.poll() is None for p in processes.values()), "NATS config rejected")
    await eventually(create, "forming a three-replica stream")
    await eventually(lambda: inspect_stream(NODES, 0), "initial replication")
    denied = await verify_subjects()
    await emit(NODES, events[:3], 0)
    leader = await eventually(lambda: inspect_stream(NODES, 3), "first three events")
    nodes = NODES
    replacement = leader
    if failure:
        print("  stop leader", leader, "after 3 ACKs", flush=True)
        processes[leader].kill()
        processes[leader].wait(timeout=5)
        nodes = tuple(n for n in NODES if n != leader)
        if scenario == "quorum":
            processes[nodes[1]].kill()
            processes[nodes[1]].wait(timeout=5)
            nc = await connect("station", nodes[:1])
            try:
                await nc.flush(timeout=2)
                try:
                    await publish(nc, events[3], 4, timeout=1)
                except (nats.errors.TimeoutError, nats.js.errors.NoStreamResponseError,
                        nats.js.errors.ServiceUnavailableError):
                    print("  one server reachable · event 4 not acknowledged", flush=True)
                else:
                    raise RuntimeError("unexpected ACK without a majority")
            finally:
                await nc.close()
            processes[nodes[1]] = launch(binary, nodes[1], stack)
        replacement = await eventually(lambda: inspect_stream(nodes, 3), "leader election")
        require(replacement != leader, "leader unchanged")
        print("  elected", replacement, "· two servers available", flush=True)
    await emit(nodes, events[3:], 3)
    await eventually(lambda: inspect_stream(nodes, len(events)), "second batch")
    if failure:
        processes[leader] = launch(binary, leader, stack)
    await eventually(lambda: inspect_stream(NODES, len(events)), "replica catch-up")
    for role in ("audit", "settlement"):
        await eventually(lambda: ready_consumer(role), "durable " + role, seconds=35)
    return {"leader": leader, "elected": replacement, "replicas": 3, "messages": len(events), "denied": denied,
            "unconfirmed": [4] if scenario == "quorum" else []}


async def receipts(count):
    nc = await connect("operator", NODES)
    try:
        for role in ("audit", "settlement"):
            info = await nc.jetstream().consumer_info("TRIPS", role)
            if info.num_pending or info.num_ack_pending or info.ack_floor.stream_seq != count:
                return False
        return True
    finally:
        await nc.close()


def inputs(scenario):
    with (HERE.parent / "trips.csv").open(newline="") as source:
        events = [dict(trip=t, version=int(v), state=s, cents=int(c)) for t,v,s,c in list(csv.reader(source))[1:]]
    with (HERE.parent / "bank.csv").open(newline="") as source:
        bank = [[t, int(c)] for t,c in list(csv.reader(source))[1:]]
    if scenario == "conflict":
        events.append(dict(trip="B8", version=1, state="CLOSED", cents=1250))
    if scenario == "mismatch":
        bank = [["A7", 1300], ["B8", 1100]]
    return events, bank


def permissions(credentials):
    blocked = []
    for role, statement in [("analyst", "SELECT * FROM versions"), ("analyst", "SELECT * FROM releases"),
                            ("audit", "SELECT * FROM versions"), ("settlement", "SELECT * FROM arrivals"),
                            ("publisher", "DELETE FROM versions WHERE false")]:
        with psycopg.connect(**credentials(role), autocommit=True) as conn:
            try:
                conn.execute(statement)
            except psycopg.errors.InsufficientPrivilege:
                blocked.append(role)
            else:
                raise RuntimeError("unexpected privilege for " + role)
    return len(blocked)


def scenario(name, binary, pg):
    events, bank = inputs(name)
    failure = name == "failure"
    print("Giro ·", name, flush=True)
    with ExitStack() as stack:
        conn, credentials = stack.enter_context(database(pg))
        conn.execute("INSERT INTO releases VALUES(0,1800)")
        cluster = asyncio.run(stream(binary, stack, events, name))
        config = dict(statement=bank, failure=failure, publisher=credentials("publisher"))
        for role in ("audit", "settlement"):
            config[role] = dict(role=role, count=len(events), broker=PASSWORDS[role],
                                urls=list(URLS.values()), database=credentials(role))
        task = subprocess.run([sys.executable, "-I", "-B", HERE / "pipeline.py"], input=json.dumps(config),
                              text=True, capture_output=True, timeout=90)
        if task.returncode:
            raise RuntimeError("Pipeline failed\n" + task.stderr[-2200:])
        result = json.loads(task.stdout)
        asyncio.run(eventually(lambda: receipts(len(events)), "consumer acknowledgments"))
        with psycopg.connect(**credentials("analyst")) as analyst:
            visible = analyst.execute("SELECT cents FROM finance_total").fetchone()[0]
        total = conn.execute("SELECT count(*) FROM versions").fetchone()[0]
        denied = permissions(credentials)
        expected = name if name in ("conflict", "mismatch") else "clear"
        require(result["reconcile"] == {"decision":expected, "cents":2400, "statement_cents":2400,
                                         "quarantine":int(name=="conflict")}, "incorrect reconciliation")
        require(visible == (2400 if expected=="clear" else 1800), "wrong published amount")
        require(total == 5 and result["retries"] == (["settlement"] if failure else []), "retry count or ledger")
        require(result["settlement"][0]["delivery"] == (2 if failure else 1), "first delivery count")
        for role in ("audit", "settlement"):
            require([m["seq"] for m in result[role]] == list(range(1,len(events)+1)), "lost or reordered event")
        require(result["settlement"][4]["outcome"] == "repeat", "duplicate not recognized")
        require(result["publish"] == ("published" if expected=="clear" else "hold"), "wrong decision")
        print("  messages", len(events), "· versions", total, "· retries", result["retries"],
              "· decision", expected, "· visible cents", visible, "· blocked PG/NATS", denied, cluster["denied"], flush=True)
        return dict(scenario=name, cluster=cluster, pipeline=result, versions=total, visible=visible, denied=denied)


if __name__ == "__main__":
    require(os.geteuid() and {n for _,n in socket.if_nameindex()} == {"lo"} and
            ROOT == Path(os.environ["HOME"]) and ROOT.name.startswith("giro-"), "isolated launcher required")
    os.umask(0o077)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    binary, pg, choice = sys.argv[1:]
    names = ["normal","failure","quorum","conflict","mismatch"] if choice == "all" else [choice]
    reports = []
    for name in names:
        folder = Path(os.environ["HOME"]) / name
        folder.mkdir()
        ROOT = folder
        reports.append(scenario(name, Path(binary), Path(pg)))
    Path("evidence.json").write_text(json.dumps({"format":"giro-v1","runs":reports}, indent=2)+"\n")
