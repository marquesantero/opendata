## What can arrive?

The counter sends the code as text, the price as whole cents and the quantity as **a string of digits or an empty string**. This exercise excludes spaces, letters in the quantity and `None`.

If the quantity is blank, the team needs to review the sale. But `"0"` is a reported quantity. Only one of these cases can produce a total.

:::convert

## A choice before the calculation

Follow the `if` down to the first indented line. That’s where Python goes when the condition holds. The lines under `else` handle the other case. Look for a colon at the end of each branch header and four spaces before the instructions inside it.

Run the receipt on the blank case. The conversion happens too soon. Move the calculation to where you know you have digits. Keep each print in its own branch.

:::sale

## Tomorrow the inputs change

Suppose the team starts sending `None` as well as empty strings. The test `quantity == ""` still only detects empty strings. Sketch the path `None` would take through your program.

:::change

:::review
