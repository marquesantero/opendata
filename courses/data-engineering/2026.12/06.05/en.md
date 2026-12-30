## Are we counting messages or balances?

Operations wants to count incoming messages, including retries and deletes. Simulate streaming with the area 05 file. Update the dashboard as each message arrives, before you have the full input. What happens to the count when DELETE arrives?

:::step-1

Remember the E01 resend? The balance stayed put, but the system still had to receive another message. Here we measure that work by counting each file position once. Reading the same position again during recovery contributes nothing extra.

## How can we group all eight messages at once?

Read the entire file as a batch. Each window lasts ten minutes. Return the starting minute and count by event time in order. Where would an event at exactly 10:10 land?

:::step-2

Minutes 0 and 10 stand for 10:00 and 10:10. Dividing minute values works within this hour. Keep the date, hour and time zone when defining production windows.

## Where did E03 go?

Switch clocks in the panel. Then change SQL to use arrival. Compare the three arrival windows with two event windows. Did the ID of E03 change?

:::step-3

Both readings total eight. Event time describes when activity occurred. Arrival time tells us when work reached the platform. For intake capacity planning the second may be more useful.

## Should we publish after each message?

Compare publishing each row with microbatches of up to three messages. Publish when a group fills and flush the last group at end of file. Observe how long the oldest record waits.

:::step-4

A count-only trigger can leave records waiting on a quiet afternoon. Add a maximum delay when a deadline matters. This file has a known end. A continuous stream may never finish.
