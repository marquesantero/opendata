## Where did the file go?

Yesterday the ticket office opened a report using just its name. Today someone ran the same program from the parent folder and got FileNotFoundError. The file is still there. What changed?

A **path** tells you how to reach a file. From the project directory, `shift/A.csv` means open shift and look for A.csv. An absolute path includes the root of the file system.

:::predict

## Build the file path

The pathlib module provides tools for paths. The statement `from pathlib import Path` brings Path into your program. In `Path("shift") / "A.csv"`, the slash joins path components.

Try `.parent`, `.name` and `.suffix`. The last suffix of `A.final.csv` is .csv. Building a path does not open or create a file.

:::paths

## What if the directory changes?

Before changing the program, how could you display its working directory? What if the file ships next to a script that can run from anywhere?

:::review
