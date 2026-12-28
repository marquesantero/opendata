"""Supervisor for a single local run. No endpoint or credential comes from the host."""

from contextlib import ExitStack
from pathlib import Path
import base64
import csv
import json
import os
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import time
import uuid

HERE = Path(__file__).resolve().parent
ROOT = Path.cwd()
CACHE = Path(os.environ["PORTO_CACHE"])
MODE = sys.argv[1]
KAFKA = CACHE / "kafka_2.13-4.3.2/bin"
SPARK = Path(os.environ["SPARK_HOME"]) / "bin/spark-class"
BOOT = ",".join(f"127.0.0.1:{9092 + i * 2}" for i in range(3))
RUNNING = ExitStack()


def check(ok, why):
    if not ok:
        raise RuntimeError(why)


def wait(fn, label, timeout=60):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if result := fn():
            return result
        time.sleep(0.5)
    raise TimeoutError(label)


def ready(port):
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.5):
            return True
    except OSError:
        return False


def stop(proc):
    if proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()


def launch(name, args, block=False, **extra):
    with open(name + ".log", "ab") as log:
        proc = subprocess.Popen(
            args,
            env={**os.environ, **extra},
            stdout=log,
            stderr=log,
            start_new_session=name.startswith("worker-"),
        )
    RUNNING.callback(stop, proc)
    if block:
        check(proc.wait(timeout=100) == 0, name + " failed")
    return proc


def token():
    return base64.urlsafe_b64encode(uuid.uuid4().bytes).decode().rstrip("=")


def brokers():
    from confluent_kafka import Producer
    from confluent_kafka.admin import AdminClient, NewTopic

    cluster = token()
    initial = ",".join(f"{i + 1}@127.0.0.1:{9093 + 2 * i}:{token()}" for i in range(3))
    controls = ",".join(f"127.0.0.1:{9093 + i * 2}" for i in range(3))

    def start(i):
        return launch(
            f"broker-{i}", [KAFKA / "kafka-server-start.sh", ROOT / f"{i}.properties"]
        )

    processes = {}
    for i in range(1, 4):
        port = 9090 + i * 2
        config = ROOT / f"{i}.properties"
        config.write_text(f"""process.roles=broker,controller
node.id={i}
controller.quorum.bootstrap.servers={controls}
listeners=PLAINTEXT://127.0.0.1:{port},CONTROLLER://127.0.0.1:{port + 1}
advertised.listeners=PLAINTEXT://127.0.0.1:{port},CONTROLLER://127.0.0.1:{port + 1}
controller.listener.names=CONTROLLER
inter.broker.listener.name=PLAINTEXT
listener.security.protocol.map=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
log.dirs={ROOT}/log-{i}
num.partitions=2
num.io.threads=3
num.network.threads=2
offsets.topic.replication.factor=3
offsets.topic.num.partitions=3
transaction.state.log.replication.factor=3
transaction.state.log.min.isr=2
group.initial.rebalance.delay.ms=0
auto.create.topics.enable=false
""")
        launch(
            f"format-{i}",
            [
                KAFKA / "kafka-storage.sh",
                "format",
                "-t",
                cluster,
                "-c",
                config,
                "--initial-controllers",
                initial,
            ],
            True,
        )
    for i in range(1, 4):
        processes[i] = start(i)
    wait(lambda: all(ready(9092 + 2 * i) for i in range(3)), "Kafka listeners")
    options = {"bootstrap.servers": BOOT, "log_level": 0, "client.id": "porto"}
    admin = AdminClient(options)
    wait(lambda: len(admin.list_topics(timeout=20).brokers) == 3, "Kafka controller")
    admin.create_topics(
        [
            NewTopic(
                "rides",
                num_partitions=2,
                replication_factor=3,
                config={"min.insync.replicas": "2"},
            )
        ]
    )["rides"].result(timeout=30)

    def healthy(size):
        topic = admin.list_topics(timeout=8).topics.get("rides")
        if not topic or topic.error:
            return None
        parts = topic.partitions
        if len(parts) == 2 and all(
            p.leader > 0 and len(p.isrs) == size for p in parts.values()
        ):
            return parts[0].leader

    first = wait(lambda: healthy(3), "initial ISR")
    producer = Producer(
        {
            **options,
            "acks": "all",
            "enable.idempotence": True,
            "message.timeout.ms": 30000,
        }
    )
    with (HERE.parent / "trips.csv").open() as f:
        events = list(csv.DictReader(f))

    def send(batch):
        acknowledgments = []

        def ack(error, message):
            if error is None:
                acknowledgments.append([message.partition(), message.offset()])

        for row in batch:
            partition = int(row["trip"] == "B8")
            producer.produce(
                "rides",
                key=row["trip"],
                value=json.dumps(row),
                partition=partition,
                on_delivery=ack,
            )
        check(
            producer.flush(35) == 0 and len(acknowledgments) == len(batch),
            "unconfirmed event",
        )
        return acknowledgments

    offsets = send(events[:3])
    print("Kafka · stop partition 0 leader", first, flush=True)
    processes[first].kill()
    processes[first].wait(timeout=6)
    second = wait(lambda: healthy(2), "failover")
    check(second != first, "no new leader")
    offsets += send(events[3:])
    processes[first] = start(first)
    wait(lambda: healthy(3), "replica recovery")
    check(
        sorted(offsets) == [[0, i] for i in range(4)] + [[1, 0], [1, 1]],
        "unexpected source positions",
    )
    print("Kafka · new leader", second, "· 6 ACKs · ISR restored", flush=True)
    return dict(
        initial=first, replacement=second, isr=[3, 2, 3], offsets=sorted(offsets)
    )


def services():
    launch(
        "s3",
        [
            CACHE / "weed",
            "mini",
            "-dir=" + str(ROOT / "lake"),
            "-grpc.localSocketDir=" + str(ROOT),
            "-s3.localSocket=" + str(ROOT / "s3.sock"),
            "-filer.localSocket=" + str(ROOT / "filer.sock"),
            "-s3.localFilerSocket=" + str(ROOT / "filer.sock"),
            "-ip=127.0.0.1",
            "-ip.bind=127.0.0.1",
            "-s3.port=8333",
            "-admin.ui=false",
            "-volume.max=6",
            "-master.volumeSizeLimitMB=64",
        ],
    )
    wait(lambda: ready(8333), "S3")
    if MODE in ("continuous", "recovery"):
        return None
    launch(
        "master",
        [
            SPARK,
            "org.apache.spark.deploy.master.Master",
            "--host",
            "127.0.0.1",
            "--port",
            "7077",
            "--webui-port",
            "8080",
        ],
    )
    wait(lambda: ready(7077), "Spark master")

    def worker(i):
        return launch(
            f"worker-{i}",
            [
                SPARK,
                "org.apache.spark.deploy.worker.Worker",
                "--host",
                "127.0.0.1",
                "--port",
                str(7077 + i),
                "--webui-port",
                str(8080 + i),
                "--cores",
                "1",
                "--memory",
                "1200m",
                "--work-dir",
                str(ROOT / f"work-{i}"),
                "spark://127.0.0.1:7077",
            ],
        )

    first = worker(1)
    worker(2)
    from urllib.request import urlopen

    def active():
        with urlopen("http://127.0.0.1:8080/json/", timeout=4) as r:
            return json.load(r)["aliveworkers"] == 2

    wait(lambda: ready(8080), "Spark web")
    wait(active, "two Spark workers")
    print("Spark · two registered workers · local S3 ready", flush=True)

    def replace_worker():
        # The tasks signal only after their GETs. Target a process group we created.
        if MODE != "incident" or (ROOT / "worker-lost").exists():
            return
        traces = list(ROOT.glob("read-*.json"))
        if len(traces) != 2:
            return
        groups = {json.loads(path.read_text())["worker"] for path in traces}
        check(len(groups) == 2 and first.pid in groups, "expected two separate workers")
        check(
            first.poll() is None and os.getpgid(first.pid) == first.pid,
            "unexpected worker group",
        )
        os.killpg(first.pid, signal.SIGKILL)
        first.wait(timeout=10)
        (ROOT / "worker-lost").touch()
        worker(3)
        print("Spark · worker 1 lost during read · replacement started", flush=True)

    return replace_worker


def schedule(replace_worker):
    import psycopg2

    pg = Path(os.environ["PORTO_PG"])
    airflow = CACHE / "py/bin/airflow"
    launch(
        "initdb",
        [
            pg / "initdb",
            "-D",
            ROOT / "meta",
            "-U",
            "airflow",
            "--no-locale",
            "-E",
            "UTF8",
            "--auth-host=trust",
            "--auth-local=reject",
        ],
        True,
    )
    launch(
        "postgres",
        [
            pg / "postgres",
            "-D",
            ROOT / "meta",
            "-h",
            "127.0.0.1",
            "-p",
            "55432",
            "-k",
            str(ROOT),
        ],
    )
    wait(lambda: ready(55432), "metadata")
    (ROOT / "dags").mkdir()
    shutil.copy(HERE / "flow.py", ROOT / "dags/flow.py")
    os.environ.update(
        AIRFLOW_HOME=str(ROOT),
        AIRFLOW__CORE__DAGS_FOLDER=str(ROOT / "dags"),
        AIRFLOW__CORE__LOAD_EXAMPLES="False",
        AIRFLOW__CORE__DAGS_ARE_PAUSED_AT_CREATION="False",
        AIRFLOW__CORE__EXECUTOR="LocalExecutor",
        AIRFLOW__CORE__PARALLELISM="2",
        AIRFLOW__CORE__EXECUTION_API_SERVER_URL="http://127.0.0.1:18743/execution/",
        AIRFLOW__API__BASE_URL="http://127.0.0.1:18743",
        AIRFLOW__API_AUTH__JWT_SECRET=secrets.token_hex(32),
        AIRFLOW__DATABASE__SQL_ALCHEMY_CONN="postgresql+psycopg2://airflow@127.0.0.1:55432/postgres",
        AIRFLOW__DAG_PROCESSOR__REFRESH_INTERVAL="4",
        AIRFLOW__DAG_PROCESSOR__PARSING_PROCESSES="1",
        AIRFLOW__SCHEDULER__SCHEDULER_HEARTBEAT_SEC="1",
        AIRFLOW__CORE__UNIT_TEST_MODE="False",
    )
    launch("migrate", [airflow, "db", "migrate"], True)
    api = launch(
        "api",
        [
            airflow,
            "api-server",
            "--host",
            "127.0.0.1",
            "--port",
            "18743",
            "--workers",
            "1",
            "--apps",
            "execution",
        ],
    )
    wait(lambda: ready(18743), "Airflow API")
    check(api.poll() is None, "Airflow API startup")
    launch("processor", [airflow, "dag-processor"])
    launch("scheduler", [airflow, "scheduler"])
    print("Airflow · waiting for the scheduled run", flush=True)
    with psycopg2.connect(
        host="127.0.0.1", port=55432, user="airflow", dbname="postgres"
    ) as db:
        db.autocommit = True
        if MODE in ("continuous", "recovery"):
            sys.path.insert(0, str(HERE))
            import cycle

            return cycle.observe(db, wait)
        previous = []

        def finished():
            replace_worker()
            with db.cursor() as q:
                q.execute(
                    "SELECT task_id,state,try_number FROM task_instance WHERE dag_id='porto' ORDER BY task_id,try_number"
                )
                rows = q.fetchall()
                if rows != previous:
                    print("  ", [(a, b, c) for a, b, c in rows if b], flush=True)
                    previous[:] = rows
                q.execute("SELECT state FROM dag_run WHERE dag_id='porto'")
                status = q.fetchone()
                if status and status[0] == "failed":
                    raise RuntimeError("Airflow job failed")
                if status and status[0] == "success":
                    return rows

        rows = wait(finished, "Airflow run", timeout=525)
    check(
        [x for x in rows if x[1] == "failed"] == [("bronze", "failed", 1)],
        "missing failed attempt",
    )
    rows = [x for x in rows if x[1] == "success"]
    check(
        len(rows) == 4
        and all(
            b == "success" and c == (2 if a == "bronze" else 1) for a, b, c in rows
        ),
        "task attempts",
    )
    return {a: c for a, b, c in rows}


def main():
    check(
        ROOT == Path(os.environ["HOME"])
        and ROOT.name.startswith("porto-")
        and os.geteuid()
        and {n for _, n in socket.if_nameindex()} == {"lo"},
        "sandbox required",
    )
    os.umask(0o077)
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    os.environ.update(
        PORTO_DIR=str(HERE),
        PORTO_MODE=MODE,
        SPARK_LOCAL_IP="127.0.0.1",
        PYSPARK_PYTHON=sys.executable,
        SPARK_DAEMON_MEMORY="512m",
        JAVA_TOOL_OPTIONS="-XX:ActiveProcessorCount=2 -XX:-UsePerfData",
        KAFKA_HEAP_OPTS="-Xms256m -Xmx512m",
        LOG_DIR=str(ROOT / "kafka-logs"),
        AWS_DEFAULT_REGION="us-east-1",
        AWS_ACCESS_KEY_ID=secrets.token_hex(12),
        AWS_SECRET_ACCESS_KEY=secrets.token_hex(24),
    )
    if MODE in ("kube", "identity"):
        sys.path.insert(0, str(HERE))
        import kube

        report = {
            "kubernetes": kube.run(
                (HERE.parent / "bank.csv").read_bytes(),
                "bank.csv",
                federated=MODE == "identity",
            )
        }
    else:
        report = {"kafka": brokers()}
        replace_worker = services()
        report["airflow"] = schedule(replace_worker)
        for name in (
            ()
            if MODE in ("continuous", "recovery")
            else ("bronze", "silver", "verify", "release")
        ):
            report[name] = json.loads((ROOT / (name + ".json")).read_text())
    (ROOT / "report.json").write_text(
        json.dumps({"format": "porto-v1", "mode": MODE, **report}, indent=2) + "\n"
    )


if __name__ == "__main__":
    with RUNNING:
        try:
            main()
        except Exception:
            for log in sorted(ROOT.glob("*.log")):
                lines = log.read_text(errors="replace").splitlines()
                errors = [
                    l
                    for l in lines
                    if any(x in l for x in ("Exception", "ERROR", "Error", "FATAL"))
                ]
                for line in errors[-2:]:
                    if not any(
                        x in line.lower()
                        for x in ("secret", "password", "token", "credential")
                    ):
                        print(log.name, line[:220], flush=True)
            raise
