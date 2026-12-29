## The data came from a spreadsheet

The spreadsheet shows collection point codes and box counts. The system supplies both fields as text. In Python, text values are called **strings**.

:::codes

:::predict

## Two uses of the plus sign

Run the starter code and look at where the second digit went. With strings, `+` sticks one piece of text onto the next. For a box count, you want an integer. If `a` holds `"8"`, `int(a)` gives you the number `8`. Would you make the same choice for a pickup code like `"007"`?

:::convert

:::solve-convert

## An invisible space

Text sometimes has extra spaces at the ends. `" 007 ".strip()` returns "007". The dot selects an operation on the string. The parentheses run that operation.

:::label

:::solve-label

## What if a field is empty?

An empty string is written as `""`. If you try `int("")`, Python raises a `ValueError` because the content doesn’t represent an integer.

:::blank
