## Which failure belongs here?

The agreed input is text. An unreadable quantity goes to review. If the reader sends `None`, another part of the system broke the agreement. The caller needs to find out.

Keep the `try` block small enough to cover just the conversion. Now `except ValueError:` can send unreadable text for review. What happens if the input is `None`? A different exception travels up the call stack until something handles it or the program stops.

:::predict

## Narrow the handler

The starter catches `Exception`, which includes both errors. Run it first. The None case should reach the panel as an exception. The outer check catches it to display its name.

Handled exceptions also appear in the replay. Jump to the exception and step forward to find out whether the program entered the handler.

The checks use `repr` to show how a value is represented in Python. Returned strings include quotes. The panel prints TypeError without quotes when it catches the exception.

:::convert

## A message or an exception?

If the caller received the string "TypeError", would its except block run? Read the checks and explain the difference.

:::review
