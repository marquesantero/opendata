## What do quotes preserve?

At the counter, **007** identifies a sale. The quantity also arrives as text, for example `"3"`. A sequence of characters in quotes is a **string** of type `str`.

The sales system looks up a sale by its three-character code. Run `int("007")` and you’d have just the number 7 to give it. Keep the code as text and convert the field you actually need for arithmetic.

:::join

## A receipt with two fields

In `print("007", 750)`, the comma separates the values and Python puts a space between them. The quotation marks around the string do not appear in the output.

Run the program and see what happens when text is multiplied by an integer. Then adjust the types. The panel uses quotes around stored strings to help you tell text and numbers apart.

:::receipt

## Can converting back to text undo the loss?

A colleague suggests `str(int("007"))`. The `str` function converts an object to text. Read from the inside out. Which value reaches `str`?

:::undo
