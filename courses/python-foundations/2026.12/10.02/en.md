## Two fields that should stay put

A note like `("007", "OUT")` depends on field order. Someone reading your code six months from now needs to remember what each position means.

Think of a form with spaces for a copy ID and an action. The **class** describes the form. Each completed record is an **instance**. Put `@dataclass` above the class and Python supplies the code to initialize records and compare their fields.

:::predict

## Name the fields

Import dataclass from dataclasses. Below `@dataclass(frozen=True)`, write `class Movement:`. Indent by four spaces and declare `code: str` and `action: str` on separate lines.

These annotations describe the strings you expect. They do not convert or validate values on their own. The panel creates two records and tries to overwrite one ID.

:::record

## What does frozen protect?

What if we added a list of notes and someone called append? Try removing frozen=True and watch the last printed value.

:::review
