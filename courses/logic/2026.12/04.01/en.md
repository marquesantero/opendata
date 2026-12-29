## Two trips with the same total

There are four seats. A has four people without tickets and B has four with tickets. The report says “full”. Write down who should be aboard. What information is missing from the report?

:::decision

## Reproduce before fixing

Go to the end with the supplied rules. Open the trace table and find the first decision that differs from your prediction. Remove B and repeat. A single entry already exposes the bug. This is a **counterexample**.

:::crossing

## Keep a test for later

Keep the smallest example that exposes the failure. If a later change brings the bug back, this **regression test** will catch it. Include the input and expected output in your record.

:::transfer
