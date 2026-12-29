## Agree on the rules first

The team accepts whole numbers starting at zero. Spaces at the edges can go. Blank fields, negative numbers and text such as "two" need review. We’ll accept only digits from 0 through 9.

:::raw

:::check

## Check before converting

The method `s.isdecimal()` checks for one or more decimal digits. The method `s.isascii()` restricts characters to the ASCII set, which includes digits 0 through 9. Use `and` when both conditions must be true.

:::parse

## Separate records for review

The expression `n is None` checks whether a value is missing. Inside a loop, `continue` skips to the next record. A bad row won’t stop the rest of the file.

:::reject

## A correct total can hide an error

Another team dropped the zero along with the two invalid values. The total is still 12.

:::predict
