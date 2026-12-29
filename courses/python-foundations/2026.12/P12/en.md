## Final project · The library closes at six

It’s 5:50 p.m. and the library closes in ten minutes. Every copy was available this morning. Now the file shows the same copy being checked out twice in a row. The next shift needs both pieces of information. Keep the original loan active, report the duplicate request and finish processing the file.

Use the next step’s panel to walk through the file. Before advancing, predict which copies are out and which positions were refused. Change the renewal limit and find the first difference.

:::predict

## Process the whole shift

Start in the blank editor with `def process(movements, allow):`. The source yields trimmed code and action pairs once. Start with a dictionary of active loans and a list of refused positions. Return both in that order as a tuple.

Number data records from 1. Refuse empty IDs, unknown actions and impossible transactions. OUT adds an available ID with count 0. IN removes an active ID. EXT increments an active count only if `allow(count)` approves. A refusal leaves the balance unchanged. You may reuse the function from lesson 12.02.

The check repeats the shift with a fresh source. The timeline illustrates the expected rules. Changing its limit lets you try alternatives. The editor continues to use each scenario’s original limit.

:::loans

## Hand off your project

Create an empty folder. Download the starter files and write the modules following the README. To reuse the editor code, also download your project and compare the files. Your project ZIP contains your own function plus supporting files.

Deliver sample input, a report, instructions and tests. Ask someone to run it in a second folder, allow two renewals and rerun the tests without changing the reader. Note what needed explanation. The browser checks the processing function. Verify the terminal handoff separately.

:::review
