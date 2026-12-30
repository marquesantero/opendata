## Eight lines arrived. Are they eight orders?

Farol just received two batches of balance updates from a new source, separate from the statement in area 04. Compare lines 1 and 3. Which fields stayed the same and which changed? What does that tell you about what one line represents?

:::raw

Each JSONL line holds one JSON object. One event can arrive multiple times. Line number identifies the delivery. The id and version pair identifies the change we must evaluate. All times share a day and time zone.

## Which messages took over ten minutes?

The team monitors upstream delay. Return line number, ID and delay in minutes for deliveries that took over ten minutes. The file has been read in physical order.

:::clocks

The E01 retry took 17 minutes and E03 arrived 23 minutes late. Sorting everything by event_time would hide the sequence seen by the receiver. Preserve both clocks and a read position.

## Does a deletion need an amount?

The partner uses UPSERT to set a new balance and DELETE to remove a key. A ninth line has no amount. The validator also rejected line 5. Fix the operation-specific rule.

:::contract

This feed uses whole dollars from zero to one billion. For fractional amounts, specify the scale and use integer cents or a decimal type. The full ingest.py validator checks keys, versions and timestamps too.

## Which line would you send back?

Simulate a truncated line and a missing ID. Run the parser and trace each rejection to the source file and line. Check the original is unchanged.

:::trace

The landing area preserves what arrived. For investigations also record object version, batch and collection time. Restrict access to sensitive raw data. Even an unreadable message needs an address.

:::trace-note
