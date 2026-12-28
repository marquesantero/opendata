"""Run a single durable consumer. Receive only that worker's credentials over stdin."""
import asyncio
import json
import os
import sys

import nats
import psycopg


def settle(db, seq, event):
    key = event["trip"], event["version"]
    values = event["state"], event["cents"]
    inserted = db.execute("INSERT INTO versions VALUES (%s,%s,%s,%s) ON CONFLICT DO NOTHING",
                          key + values).rowcount
    if inserted:
        return "new"
    saved = db.execute("SELECT state,cents FROM versions WHERE trip=%s AND version=%s", key).fetchone()
    if saved == values:
        return "repeat"
    db.execute("INSERT INTO quarantine VALUES (%s,%s,%s,%s) ON CONFLICT DO NOTHING",
               (seq, *key, event["cents"]))
    return "conflict"


async def run(config):
    name = config["role"]
    nc = await nats.connect(config["urls"], user=name, password=config["broker"],
                            inbox_prefix="_INBOX." + name, allow_reconnect=False)
    outcomes = []
    try:
        sub = await nc.jetstream().pull_subscribe_bind(stream="TRIPS", consumer=name)
        with psycopg.connect(**config["database"], autocommit=True) as db:
            for _ in range(config["count"]):
                msg, = await sub.fetch(1, timeout=8)
                seq = msg.metadata.sequence.stream
                event = json.loads(msg.data)
                with db.transaction():
                    if name == "audit":
                        db.execute("INSERT INTO arrivals VALUES (%s,%s) ON CONFLICT DO NOTHING", (seq, event["trip"]))
                        result = "observed"
                    else:
                        result = settle(db, seq, event)
                # Deliberate process death after COMMIT, before the broker receives an ACK.
                if config["crash"] and seq == 1:
                    os._exit(42)
                await msg.ack_sync(timeout=3)
                outcomes.append(dict(seq=seq, delivery=msg.metadata.num_delivered, outcome=result))
    finally:
        await nc.close()
    print(json.dumps(outcomes))


if __name__ == "__main__":
    asyncio.run(run(json.load(sys.stdin)))
