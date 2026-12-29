## Two trips with the same total

The report says “Full.” Two groups of four showed up for a four-seat boat, but only the second group, B, had tickets. Would the report look any different if A had boarded by mistake? Write down what you’d need to check who actually sailed.

:::decision

## Reproduce before fixing

Go to the end with the supplied rules. Open the trace table and find the first decision that differs from your prediction. Remove B and repeat. A single entry already exposes the bug. This is a **counterexample**.

:::crossing

## Keep a test for later

Keep the smallest example that exposes the failure. If a later change brings the bug back, this **regression test** will catch it. Include the input and expected output in your record.

:::transfer
