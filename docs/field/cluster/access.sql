-- Only the disposable cluster bootstrap runs as its owner.
REVOKE ALL ON DATABASE postgres FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE postgres TO audit, settlement, publisher, analyst;
GRANT USAGE ON SCHEMA public TO audit, settlement, publisher, analyst;

CREATE TABLE arrivals (seq bigint PRIMARY KEY, trip text NOT NULL);
CREATE TABLE versions (
    trip text, version integer CHECK (version > 0),
    state text NOT NULL CHECK (state IN ('CLOSED','VOID')),
    cents integer NOT NULL CHECK (cents >= 0),
    PRIMARY KEY(trip,version)
);
CREATE TABLE quarantine (seq bigint PRIMARY KEY, trip text, version integer, cents integer);
CREATE TABLE releases (batch integer PRIMARY KEY, cents bigint NOT NULL);
CREATE VIEW finance_total AS SELECT cents FROM releases ORDER BY batch DESC LIMIT 1;

GRANT INSERT, SELECT ON arrivals TO audit;
GRANT INSERT, SELECT ON versions, quarantine TO settlement;
GRANT SELECT ON versions, arrivals, quarantine TO publisher;
GRANT INSERT ON releases TO publisher;
GRANT SELECT ON finance_total TO analyst;
