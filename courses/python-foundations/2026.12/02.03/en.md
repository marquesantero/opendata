## Three replies from the counter

A refund can have value **zero**. A field someone left blank may arrive as `""`. When the system did not receive the field, we’ll represent that absence with `None`.

A comparison produces a **bool** value. The two possible values are `True` and `False`. Use `==` to compare values. To check specifically for `None`, write `value is None`.

:::equal

## Ask each question separately

Converting with `bool(value)` gives `False` for zero, an empty string and None. It loses a distinction we need. Look at the types in the panel before editing.

:::absence

## One more test

Now imagine a field containing a space between quotes. It may look empty on screen. The program compares the actual characters it received.

:::space
