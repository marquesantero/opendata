## The file the next shift will read

At closing time the program must write a JSON document with two fields. The active field maps checked-out IDs to their renewal counts. The rejected field lists refused positions in arrival order.

What happened at the desk if the report reads `{"active": {"A": 0}, "rejected": [2]}`? A went out and hasn’t been renewed. Row 2 tried to return B without a checkout. Which part of the report shows that A’s loan survived the rejection?

:::predict

## Keep writing separate from decisions

The function receives the active pairs, rejected positions and output path. Use `dict(pairs)` to build the balance. Each active ID appears once. Both languages use the field names active and rejected.

Write one UTF-8 JSON object. The panel opens the file, sorts the pairs by ID for comparison and displays the rejection list.

:::publish

## Why reopen the file?

Try replacing the write with print. Where did the text go? Which error did the reader encounter afterward?

:::review
