## The 10:17 crash

A partner resent two payment batches. What keeps an old charge from coming back after it’s been canceled? Each line in `events.jsonl` describes one change. **UPSERT** records an amount and **DELETE** cancels the key. Keep the cancellation version after removing the charge so you can recognize older messages.

Accept higher versions. For equal versions, compare the operation, amount and event time. An identical copy is a retry. Set conflicting changes aside for investigation.

:::incident

## Fix the Python processing rule

On a slower computer, you can investigate the incident in the simulator alone. To practice coding, run the program here or download both files and use Python 3.10 or later in the same folder.

:::replay

## Check the destination with SQL

Compare the result with the simulation report. Once the positions match, try `SELECT * FROM rejected` and look for the amount that was left out.

:::audit

## Hand over to the next shift

The next person on duty needs to be able to reproduce your decision. Include the history with your instructions.

:::handoff
