## Three paths on the dock

At the counter, `quantity is None or quantity == ""` would detect either kind of missing value. With `or`, one true condition is enough. With `and`, both must be true.

On the dock, the crew needs to know **why** a group didn’t board. Check tickets first, then check capacity. The word `elif` introduces another question, asked only if the previous one was false. The `else` covers what remains.

:::priority

## One seat makes a difference

Three people are waiting and exactly three seats remain. Would `group < free` let them board? Compare it with `group <= free`, which includes an exact fit. Earlier in the decision, `not ticket` reverses the ticket check so the crew can handle missing tickets first.

:::gate

## One condition or two decisions?

Try replacing `elif` with a second `if`. Run the case without tickets and inspect the output. Undo the change afterwards.

:::prints
