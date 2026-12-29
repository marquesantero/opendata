## Three paths on the dock

At the counter, `quantity is None or quantity == ""` would detect either kind of missing value. With `or`, one true condition is enough. With `and`, both must be true.

On the dock, the crew needs to know **why** a group didn’t board. Check tickets first, then check capacity. The word `elif` introduces another question, asked only if the previous one was false. The `else` covers what remains.

:::priority

## One seat makes a difference

The expression `not ticket` reverses the truth value of `ticket`. The test `group < free` asks whether space will be left over. The test `group <= free` includes equality.

:::gate

## One condition or two decisions?

Try replacing `elif` with a second `if`. Run the case without tickets and inspect the output. Undo the change afterwards.

:::prints
