## Which failure belongs here?

The agreed input is text. An unreadable quantity goes to review. If the reader sends `None`, another part of the system broke the agreement. The caller needs to find out.

Put the conversion inside `try`. If it raises `ValueError`, Python enters the matching `except ValueError:` block. Other exceptions travel up the calls until they find a handler.

:::predict

## Narrow the handler

The starter catches `Exception`, which includes both errors. Run it first. The None case should reach the panel as an exception. The outer check catches it to display its name.

Handled exceptions also appear in the replay. Jump to the exception and step forward to find out whether the program entered the handler.

The checks use `repr` to show how a value is represented in Python. Returned strings include quotes. The panel prints TypeError without quotes when it catches the exception.

:::convert

## A message or an exception?

If the caller received the string "TypeError", would its except block run? Read the checks and explain the difference.

:::review
