## What can arrive?

The counter sends the code as text, the price as whole cents and the quantity as **a string of digits or an empty string**. This exercise excludes spaces, letters in the quantity and `None`.

If the quantity is blank, the team needs to review the sale. But `"0"` is a reported quantity. Only one of these cases can produce a total.

:::convert

## A choice before the calculation

Read `if` as a question and `else` as the alternative. Each line that opens a branch ends in a colon. Lines indented by four spaces belong to that branch.

Run the receipt on the blank case. The conversion happens too soon. Move the calculation to where you know you have digits. Keep each print in its own branch.

:::sale

## Tomorrow the inputs change

Suppose the team starts sending `None` as well as empty strings. The test `quantity == ""` still only detects empty strings. Sketch the path `None` would take through your program.

:::change

:::review
