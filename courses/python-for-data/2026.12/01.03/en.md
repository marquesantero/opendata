## The data came from a spreadsheet

The spreadsheet shows collection point codes and box counts. The system supplies both fields as text. In Python, text values are called **strings**.

:::codes

:::predict

## Two uses of the plus sign

Run the example before editing. With strings, `+` joins characters. To turn the text "8" into the integer 8, use `int("8")`. For a value stored under a name, write `int(a)`.

:::convert

:::solve-convert

## An invisible space

Text sometimes has extra spaces at the ends. `" 007 ".strip()` returns "007". The dot selects an operation on the string. The parentheses run that operation.

:::label

:::solve-label

## What if a field is empty?

An empty string is written as `""`. If you try `int("")`, Python raises a `ValueError` because the content doesn’t represent an integer.

:::blank
