"""Airflow DAGs for single batches and the bounded continuous lab."""

from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import subprocess
import sys

from airflow.sdk import dag, task, get_current_context


def execute(stage):
    root = Path(os.environ["HOME"])
    with (root / (stage + ".log")).open("a") as log:
        subprocess.run(
            [
                sys.executable,
                "-I",
                "-B",
                Path(os.environ["PORTO_DIR"])
                / ("cycle.py" if stage == "cycle" else "stages.py"),
                stage,
            ],
            cwd=root,
            env={**os.environ, "PORTO_TRY": str(get_current_context()["ti"].try_number)}
            if stage == "cycle"
            else None,
            stdout=log,
            stderr=log,
            check=True,
            timeout=410,
        )


@dag(
    dag_id="porto",
    schedule="@once",
    start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
    catchup=False,
)
def porto():
    @task(retries=1, retry_delay=timedelta(seconds=3))
    def bronze():
        execute("bronze")

    @task
    def silver():
        execute("silver")

    @task
    def verify():
        execute("verify")

    @task
    def release():
        execute("release")

    bronze() >> silver() >> verify() >> release()


@dag(
    dag_id="porto_watch",
    schedule="@continuous",
    max_active_runs=1,
    start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
    catchup=False,
)
def watch():
    @task(
        retries=int(os.environ["PORTO_MODE"] == "recovery"),
        retry_delay=timedelta(seconds=3),
    )
    def project():
        execute("cycle")

    project()


if os.environ["PORTO_MODE"] in ("continuous", "recovery"):
    watch()
else:
    porto()
