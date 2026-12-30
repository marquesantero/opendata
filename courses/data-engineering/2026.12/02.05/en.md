## Why does 007 still need quotes?

The sales report needs to keep 007 and 7 separate. Run the reader and match its output to the column names on the first line of the CSV. Add `amount` alongside the order ID and store code.

:::read

`with` closes the file after its block. UTF-8 handles accented text. `newline=""` lets the CSV reader handle line endings. `DictReader` yields one dictionary at a time and keeps values as strings.

## Where did the last cent go?

One dollar is 100 cents. Convert 0.29 to a binary floating-point number using `float`. Compare it with a calculation starting from the original text.

:::money

Our rule accepts nonnegative prices with up to two decimal places. Try 12.50 too. We’ll check the format before converting so 12.505 is rejected.

## Which prices need correction?

The register allows 1 to 12 whole digits and an optional decimal point followed by one or two digits. Try a negative price and a comma. What happens after the first error?

:::errors

`re.fullmatch` checks the whole string. `[0-9]` matches one digit. Braces specify a repeat count. The pattern `[.]` matches a literal period. A bare dot would also match the comma in `12,50` or the letter in `1e2`. `except` catches the expected error so the loop continues.

## Two bad rows. What about the other six?

Preview `invalid.csv`. Find an impossible date and an invalid amount before running. Then open the generated JSON to inspect the surviving orders.

:::output

`fromisoformat` checks the calendar. `continue` skips to the next order. With one physical line per order, `line_num` identifies the bad line. `json.dumps` turns a list into JSON text. Error reports contain only field and line.
