## When should we stop retrying?

Your request for a page of trips timed out (`TIMEOUT`). On another run the server answered, but the page had no `ids` field. Would you retry both requests?

The list simulates consecutive responses for one cursor, the API’s reading position. The budget includes the first call. An object without ids breaks the contract. Repeating it can hide the problem.

:::predict

## Count the requests

Print the final status and the number of calls. Retry only after a `TIMEOUT`. If the response includes `ids`, stop with `OK`, even for an empty list. If the field is missing, stop with `FIELD`. Use `PARTIAL` if you run out of attempts or responses before either outcome.

**Pausing collection**

The simulator supplies recorded responses. To model a real API delay, record a one-second wait after the first timeout and two after the second. Skip the wait after the last attempt. Test without sleep.

:::response

:::bike-api

## What should the on-call team know?

Compare exhausting the budget with receiving a document without ids. What would you include in an on-call alert?

:::review
