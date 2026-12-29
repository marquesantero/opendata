## When should we stop retrying?

The station replies with a page or a warning. TIMEOUT means the request did not finish in time. A page missing the ids field needs a different decision.

The list simulates consecutive responses for one cursor, the API’s reading position. The budget includes the first call. An object without ids breaks the contract. Repeating it can hide the problem.

:::predict

## Count the requests

Print status and call count. Retry only TIMEOUT. Stop at OK on receiving ids, even if empty, or FIELD if missing. Use PARTIAL if you run out of attempts or replies.

**Pausing collection**

The simulator supplies recorded responses. To model a real API delay, record a one-second wait after the first timeout and two after the second. Skip the wait after the last attempt. Test without sleep.

:::response

:::bike-api

## What should the on-call team know?

Compare exhausting the budget with receiving a document without ids. What would you include in an on-call alert?

:::review
