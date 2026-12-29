## Yesterday’s file arrived today

The March report uses the delivery date. The file arrived on **April 1, 2026**. Dates are stored in year, month, day order using the ISO format `2026-03-31`.

:::days

:::check

## The month changed

March 31 and April 1 are a day apart. Subtracting the day numbers would give you a very different answer. Import `date` with `from datetime import date` and use `date.fromisoformat` to turn the text into dates. Subtract the start date (`start`) from the end date (`end`) and read `.days` on the resulting interval.

:::elapsed

## Include the final day

The operator `<=` means “less than or equal to”. Write `start <= day <= end` to include both endpoints. Compare the code with this rule.

:::march

## A test worth keeping

Choose a record that would fail if someone removed equality at the upper boundary.

:::predict
