## Will one extra field break the reader?

The partner added a source column. One team checks the exact field list and another reads only the fields it uses. Try the same delivery with each. If they need that column tomorrow, what can they recover from the original?

:::extension

An optional extension can be safe for one reader and break another. Coordinate changes with consumers and keep tests for both versions.

## The amount became an object

A new producer sends value and currency together. Process the row and inspect its rejection. Open the raw record and make sure the amount did not become zero.

:::schema

Useful quarantine retains the source reference, reason and reader version. Assign an owner and a deadline. Here we preserve the raw row and decision. Record the adapter version in the next exercise.

## How do we accept USD without treating BRL as dollars?

The adapter receives old integers and new objects. Fix validation to accept only whole USD amounts including zero. Reject booleans, strings, missing currency and negatives. Record which rule version you would approve.

:::adapter

The contract uses whole dollars. An amount in BRL needs a separate rule specifying the exchange rate source and date. A silent conversion would change the balance’s meaning.

:::adapter-note

## How can we redrive just the repaired row?

Read the quarantined original, apply the approved adapter and send the normalized row twice. Inspect the first credit and the second attempt. Check the retained evidence.

:::redrive

The repair preserves the source key and version. The adapter has its own version. Link the rejection to the redrive and resolve the alert only after the destination confirms the write.
