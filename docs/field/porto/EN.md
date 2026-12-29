# Giro · from Kafka to release

At 6 p.m., Finance needs to know how much to charge for bike rentals. A server went down, a task stopped mid-write and the bank statement totals $24.00. The previous $18.00 batch is still visible. When would you replace it?

Open `trips.csv`. Cover the last three lines and write down what you would charge for A7. Read the rest. Which ride was canceled? Which event had you already seen? Save your prediction.

**To follow the recovery**, record the last event read, what was saved and the batch Finance can still see. Fill in all three before and after the failure. When does the charge change for someone reading the report?

## Choose how to investigate

- **Browser only.** In project P07, open **Giro · from Kafka to release**. Compare the examples, choose a stage to see the evidence and decide which batch to keep. The browser reads recorded runs. It does not start a cluster.
- **Your computer.** Extract the ZIP into a new directory. Open a terminal alongside this README, the two CSVs and the `porto` folder. In the repository, work from `docs/field` or use the Makefile targets at the root. Familiarity with the terminal, SQL and Python functions will help.

### What if the services are too heavy for my computer?

Open **Lab → In the browser** for a four-step simulation. For actual SQLite transactions, download the separate kit under **With Python**. That exercise simulates Porto partitions. You can also inspect P07 reports recorded with the services running.

- **Without KVM**, use `setup-data`, then `data`, `mismatch`, `incident`, `continuous` or `recovery`. Setup downloads about 618 MiB of artifacts plus Python packages. You still need the Linux data services.
- **With KVM and QEMU**, use `setup-kube` for `kube` or `setup` for `all` and `identity`. Only those three run modes start the VM. The `identity` exercise also needs the Python environment from full setup.

### Before installing

Use a regular account on Linux x86-64 with user, network, mount, PID and UTS namespaces enabled. You need an up-to-date Python 3.11 or later with the tarfile `data` filter, curl, unshare, ip and hostname. Data processing also needs uv, JDK 17 at `/usr/lib/jvm/java-17-openjdk-amd64` and PostgreSQL 16, 17 or 18 server binaries in `/usr/lib/postgresql/<version>/bin`. No running database is needed.

For Kubernetes you need read and write access to `/dev/kvm`, plus qemu-system-x86_64, qemu-img and genisoimage. For a full run, plan for four cores, 16 GiB of available RAM and 8 GiB of free storage across your working directory and /tmp. The VM uses 4 GiB and three virtual CPUs. Run time depends on your computer.

```sh
python3 porto/lab.py setup
python3 porto/lab.py all
python3 porto/lab.py mismatch
```

Only setup uses the internet. It downloads about 1.3 GB of public artifacts plus Python packages. See `porto/artifacts.json` for URLs and checksums and `porto/requirements.lock` for pinned packages. The uv tool creates a Python 3.12 environment. Everything goes under `.venv/porto` in your working directory. Without KVM, use just the first pair of commands below. To study Kubernetes Jobs alone, use the second pair.

```sh
python3 porto/lab.py setup-data
python3 porto/lab.py data
# The same components also support mismatch.

python3 porto/lab.py setup-kube
python3 porto/lab.py kube
```

Each run starts fresh with a temporary working directory, a loopback-only network and disposable local credentials. Processes and the VM shut down at the end. You need no cloud account, Docker, kubeconfig or external server. Network isolation does not make arbitrary code safe. Use only reviewed scripts.

Look for the final **Evidence** line. Use **Open my JSON** to inspect that file. The hidden `.venv/porto` directory holds the last successful report per mode as `evidence-<mode>.json`. An earlier file may remain after a failed run. Check its timestamp. To reclaim space, wait for all runs to finish, save any reports you want to keep and remove only the kit’s `.venv/porto` directory.

## Investigate one decision at a time

### P05 · Who acknowledged event four?

In `sandbox.py`, follow `brokers()` as it creates three Kafka processes in KRaft mode. The rides topic has two partitions with three replicas each. We deliberately route B8 to partition 1 and A7 and C9 to partition 0.

The producer waits for all in-sync replicas (`acks=all`). After three acknowledgments, the lab stops the leader of partition 0. Compare `kafka.initial` and `replacement`. The in-sync replica set (ISR) shrinks from three to two, the configured minimum, then returns to three after restart. The elected leader can vary.

**Try it.** Draw two queues from the pairs in `kafka.offsets`. Why do two events have offset zero? What would happen to a new write with just one in-sync replica? Distinguish the write requirement from the controller quorum.

### P07 · Did the file survive the failed task?

Read `flow.py`. The Airflow scheduler starts one run with four tasks. A temporary PostgreSQL database records attempts. The first bronze attempt writes `bronze/p0.jsonl` through the SeaweedFS S3 API, then deliberately fails before committing Kafka offsets. Look for `failed`, `up_for_retry` and attempt 2. Brief states may fall between status checks.

In `stages.py`, attempt two reads from zero again, compares the bytes of p0, writes p1 and commits offsets 4 and 2, the next positions to read. The task reused one object. The consumer group had not advanced. This lab uses a fixed batch and manual partition assignment.

**Try it.** In a copy of the kit, change `retries=1` to `retries=0` in `flow.py`. Run `data`. Predict which task cannot start and explain the error. Restore the original line before continuing. Safe replay depends on checking content and identifying the batch. The Kafka commit and S3 write are separate operations.

### P06 · What did the two executors do?

In `transform.py`, each Spark executor reads one S3 object. In data, all and mismatch, a barrier stage waits for both executors at once and the test requires two different addresses. The driver checks six positions. SQL removes identical duplicates, selects the highest version per ride and only then keeps CLOSED. Conflicting values at the same version stop processing.

**Try it.** What happens if you filter for CLOSED before ranking versions? C9 reappears at $5.50. A7’s older $9.00 version arrived last. Explain why A7 is still worth $12.00. The repeated B8 also yields a single charge. Six messages become five versions and two charges.

Spark writes and rereads a small Parquet file on the computer’s shared disk. The driver uploads it to S3 as `staging/batch.parquet`. A single file and `collect()` make these six events easy to inspect. At scale, keep validation distributed and size files for your workload.

### P10 · How can another environment check the file?

In `all`, the verify task reads the Parquet file from S3 and boots a disposable Debian VM with a single-node K3s cluster. A local disk image provides dependencies and the Alpine image. The tiny file travels through a ConfigMap with a 512 KiB lab limit. The standalone `kube` mode checks `bank.csv` without Spark.

Open `job.yaml` and `guest.sh`. The test-bad Job gets a wrong SHA-256 digest and exits with code 17. The test-good Job accepts the same file with the right digest. Both use a non-root account, no mounted API token and bounded resources. The script also confirms that the namespace’s default service account cannot read Secrets.

**Try it.** Compare `silver.sha256` with `verify.kubernetes.sha256`. Can an intact file contain an incorrect charge? For larger batches, design an object reference and a minimal read policy to replace the ConfigMap.

### P11 and P12 · Who sees the result?

Compare `example.json` and `mismatch.json` in the porto directory. In `all`, the bank confirms A7 and B8 at $12.00 each. The process writes a copy keyed by its digest, updates `current.json` and reads the referenced object back. In `mismatch`, the statement shows $13.00 and $11.00. The total matches, yet two riders would be billed incorrectly. The pointer stays on the previous $18.00 batch. A successful DAG can end with a `hold` decision.

**Handoff.** Write five lines for the next shift. Identify the replaced leader, the next offset in each partition, the evidence of replay, the discrepancy per ride and your decision for Finance. Attach both JSON reports. Ask a peer to identify the incident without opening your code.

**Limits.** The processes share one computer and the S3 endpoint has one instance. Spark runs in standalone mode outside the VM. The `data` mode publishes without K3s and `mismatch` only exercises the financial hold. These two scenarios use a single writer. The next exercise introduces concurrent writers. Losing the entire physical host remains outside this lab.

## Incident · a worker fails and two processes try to publish

The shift is almost over. An operator starts a second release because the screen still shows yesterday’s batch. Meanwhile, the first run is still active. Processing may repeat work and publishing may overwrite someone else’s update. Investigate those risks separately.

Run the command below after `setup-data` or `setup`. It uses the cluster, scheduler and local S3 service. The VM stays off. In the portal, choose **Worker failure** or open your own `evidence-incident.json`.

```sh
python3 porto/lab.py incident
```

### 1. How much work did recovery cost?

Open `record_read` in `transform.py`. Each task records a completed S3 read before handing events to Spark. Once both reads appear, the supervisor in `sandbox.py` stops the first worker and its executor, then starts a replacement. Spark decides where to retry the lost task.

The lab holds the surviving task until the new read starts so you can observe the replacement. Tasks are independent in this mode. The barrier stage used in `all` could require the whole group to restart.

- In `silver.recovery.reads`, the first number counts reads of P0 and the second counts reads of P1. Each P0 read brings four events. Each P1 read brings two.
- Calculate `4 × reads[0] + 2 × reads[1]`. Compare it with `events_read`. You may see 10 or 8. This counts events read from input files. It excludes network traffic, bytes and CPU time.
- Compare that number with `silver.input` and `airflow.silver`. Six positions reached the calculation and Airflow ran silver once. Spark retried a task within that run. Airflow scheduled the second bronze attempt separately.

**Try it.** Save the report, run the command again and compare the two files. The lost partition may change. Should a difference in processing cost change the amount billed?

### 2. Which release counts?

Find `compete` in `stages.py`. Two independent processes, A and B, read batch 0 and the same ETag for `current.json`. Think of the ETag as a label returned by the service when you read an object. The processes wait for each other before writing. Each tries to point to the same verified Parquet file and records its own name as the publisher.

The `If-Match` condition requires the label to remain unchanged. In `release.race.status`, HTTP 200 identifies the accepted write. The other writer receives HTTP 412 because the pointer changed. The lab reads the pointer again, checks the winner and verifies the published Parquet bytes. The ETag guards the write. SHA-256 checks the file.

**On-call decision.** If the visible batch already contains the same file, record confirmation and stop. If the contents differ, preserve the visible release and investigate which version takes precedence. An unconditional retry could undo someone else’s release. This protection depends on all writers respecting the condition. It protects a single object update and does not create a transaction across Kafka, S3 and Airflow.

**Extra handoff.** Attach the report and record the lost partition, the number of events read again, who retried each task, which process published and how you verified the result. Explain how one reread and two publication attempts can still yield just two charges.

## P07 · Three Airflow runs

The dashboard stayed at $24.00 for two runs. Did the scheduler stop? Before restarting it, check three things. Did the run finish? Were there new messages? Did the consumer update the state behind the dashboard?

In the portal, choose **Three runs**. Locally, use `setup-data` or `setup`, then run the command below. It uses Kafka, Airflow, PostgreSQL and local S3. The amounts are an operational preview. No payments are released.

```sh
python3 porto/lab.py continuous
```

1. Find `porto_watch` in `flow.py`. With `@continuous`, Airflow schedules a run as soon as the preceding run finishes. Setting `max_active_runs=1` keeps two runs of this DAG from being active together. There is no fixed time interval.
2. Open `airflow.cycles` in `evidence-continuous.json`. Each offset pair refers to P0 and P1, in that order. A run reads from `start` up to but excluding `next`. The first run reads six events, stores state for three rides and keeps two charges. The `kafka.offsets` list covers this initial batch.
3. In the second run the starting and ending positions are both 4 and 2. The task completes with zero events. The ETag of `projection.json` stays the same because the consumer skipped the write. Clearing the results or setting the dashboard to zero would mislead readers.
4. Only then does the supervisor send `corrections.csv`. B8 arrives at version 2 for $9.50, followed by version 1 for $12.00. P1 advances from 2 to 4. P0 stays at 4. Two messages change one ride. Add A7 and B8 by hand.

**Try it.** Why might the second run be healthy even though the total stayed flat? A failed source can also produce zero events. What signal from the bike station would help you tell the difference? For your review, compare the last confirmed transmission time with the station’s normal operating window.

In `cycle.py`, the consumer compares the S3 checkpoint with the watch group’s committed offsets. A mismatch stops the task. The conditional S3 write and Kafka commit are separate. If a failure occurs between them, reconcile offsets and ride versions before replaying. The lab observes the first three scheduled runs, checks their timestamps in PostgreSQL and shuts down the services. Any extra run that gets queued cannot change the data. No permanent service or cloud billing is involved.

## P07 · Recover after failure

In **Three runs**, the B8 correction arrived during the third run. This time the process stops just after saving the updated preview and before notifying Kafka. On retry, the task finds two different records of where to resume.

Open **Recover after failure** in the portal. To reproduce the incident after `setup-data` or `setup`, run the following command. This exercise does not require KVM.

```sh
python3 porto/lab.py recovery
```

### Where did the task stop?

A checkpoint holds the calculated state and the next position to read in each partition. The Kafka consumer group records these positions when it receives a commit. The pair is ordered P0, P1.

- **Kafka [4, 2]**. The watch group would still resume at offset 2 in P1.
- **S3 [4, 4]**. The `projection.json` object already includes offsets 2 and 3 from P1. Offset 4 is the next position to read.
- **Airflow**. The first task attempt fails during the third run. The scheduler retries it within that same run.

Choose an action in the portal before reading the solution. What could go wrong if you applied the discount again? What if someone moved the offset forward without checking the file?

### Verify before committing

1. Find `os._exit(17)` in `cycle.py`. The task process exits after writing and reading the object back. The services stay up for the retry.
2. Follow `repair` in `recovery.py`. The task requires the expected range and a complete log. It replays all eight Kafka events into an empty in-memory projection. Only two messages arrived during the third run. The eight reads are for verification.
3. Compare each ride, including the canceled one, by version, state and amount. The test creates an in-memory copy with A7 at $11.00 and B8 at $10.50. The $21.50 total looks right. Replay finds $12.00 and $9.50 respectively. The incorrect copy is rejected.
4. The task checks the group and the real object again. Only then does it commit the next position of P1, moving it from 2 to 4. P0 stays at 4. The task reads both systems back.

Find `airflow.recovery` in `evidence-recovery.json`. The `attempts` field shows the failure and success recorded by Airflow. The [1, 0] pair in `writes` counts successful S3 checkpoint writes in each attempt of the third run. The retry preserved the ETag and B8 version 2. Subtracting the $2.50 adjustment again would drop the preview to $19.00.

**Handoff.** Record the offsets before and after recovery, the discrepancy that the test caught and the evidence that the checkpoint was not rewritten. Explain why the release must still wait. Compare B8 with the original statement in `bank.csv`.

**Limits.** This lab uses a single writer, two partitions and a small, stable log. Missing history or changes to the group or object during verification require an investigation. The ETag check and Kafka commit are separate operations. A production design would need writer coordination and a trusted baseline for recovery without replaying the entire log.

## P09 · Statement access in Kubernetes

Finance opened the statement but was denied permission to list objects. Should you grant more access? First identify who made the request, what they tried to do and which application the token was meant for.

Choose **Statement access** in the portal. To run locally, use the full `setup` with uv and KVM. The `setup-kube` option alone does not install the Python libraries that generate test identities. This exercise uses the VM and Python environment. It does not start Kafka or Airflow.

```sh
python3 porto/lab.py identity
```

OpenID Connect (OIDC) lets an API trust an identity issuer. Here, `identity.py` prepares fictional identities and short-lived tokens. Inside the VM, `issuer.py` serves the test issuer’s metadata and public key over HTTPS. K3s checks the signature, issuer and audience, which identifies the intended application. Role-based access control (RBAC) then decides whether the operation is allowed.

Open `access.yaml`. The Role grants only `get` on the ConfigMap named `batch` in the `porto` namespace. The RoleBinding assigns that rule to the `oidc:finance` group. Compare the four requests under `kubernetes.access` in the report.

- **200** · Finance can read the named object.
- **403** · The same identity cannot list the collection. This avoids revealing other objects.
- **403** · The visitor has a valid identity but no group binding to the read rule.
- **401** · The API rejects the dashboard token. Changing a Role cannot fix the audience.

**Handoff.** Reply to the support request without granting extra access. Explain how to read the permitted object and what to check in the application that got a 401. Keep tokens, keys and admin configuration out of the ticket. Real financial data requires its own authorization. This file contains synthetic records.

The test issuer demonstrates key discovery and the use of preissued tokens. The lab creates no external accounts and does not implement interactive login, session renewal or key rotation. The VM and identity files are discarded. The report records HTTP responses, file checks and the digest.

## Troubleshooting

- If the system blocks `unshare`, use the portal examples. Keep host protections enabled.
- If a download fails, repeat setup. If the integrity check still fails, check the URL with the maintainer. Keep the expected checksum intact.
- With less memory, run `data` and `kube` separately. Only `all` demonstrates the complete Parquet handoff.

## References

[Kafka](https://kafka.apache.org/43/getting-started/quickstart/) · [Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/) · [Spark Standalone](https://spark.apache.org/docs/4.1.1/spark-standalone.html) · [SeaweedFS S3 API](https://github.com/seaweedfs/seaweedfs/wiki/Amazon-S3-API) · [K3s](https://docs.k3s.io/installation/airgap) · [Kubernetes Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/) · [S3 If-Match](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html) · [Spark TaskContext](https://spark.apache.org/docs/latest/api/python/reference/api/pyspark.TaskContext.attemptNumber.html) · [Airflow timetables](https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/timetable.html) · [Kubernetes OIDC](https://kubernetes.io/docs/reference/access-authn-authz/authentication/#openid-connect-tokens) · [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)
