## Should one line stop the batch?

The sensor file contains one JSON document per line. A device lost power while writing. The team needs the following records and wants to know which line to request again.

A single missing bracket could make a whole JSON array unreadable. Source A uses **JSON Lines**, with a separate document on each line. How could that help you ask the device to resend just the damaged part?

Read one line at a time. Where will the JSON parser fail? Which line can you parse but still get no bike count from?

:::records

:::predict

## Tell parsing errors from invalid data

Print the number of accepted records and a list of issues in the order they arrived. Number the lines from 1. For example, if line 2 from source A contains incomplete JSON, record `A:2:JSON`.

Use `FIELD` when the JSON is valid but the result is not an object or the `bikes` key is missing. When the key is present, accept only integers from zero up. Use `TYPE` for other values, including booleans and nulls.

**Why does it fail midway?**

Try `json.loads('{}')` and `json.loads('{')` separately. The first produces an empty dictionary. In the second the parser cannot even build an object. The two failures need different responses.

:::bike-json

## Which file did line 2 come from?

Use `Counter` to count failures by reason. Check that accepted and rejected records add up to the number of lines. Repeat with source B. What must accompany line 2?

:::review
