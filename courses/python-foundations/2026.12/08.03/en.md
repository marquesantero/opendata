## Pause after each sale

Sales can keep coming in while the cashier checks the first one. How can you deliver one sale without waiting for the shift to end?

A **generator function** can hand one sale to the cashier with `yield value` and pause right there. The next request picks up where the function left off. Which sale could you hand over first?

:::predict

## Request just the first value

Loop over the source. Yield each positive value. Open the checks. The panel asks for one sale first and collects the rest only to verify your answer.

Step through to yield and observe the value it hands over. The next request resumes just after that instruction.

:::sales

## Swap yield for return

Make the change, run the code and read the message. Why did the function stop working with next? Restore your solution before moving on.

:::review
