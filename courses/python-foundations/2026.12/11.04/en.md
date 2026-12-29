## What if the file never arrived?

The library expects one file per shift with a copy ID on each line. If the file is missing, staff need to investigate delivery. A file with no codes means a quiet shift.

How do you test a missing file without deleting anyone’s report? `with TemporaryDirectory() as folder:` gives the test its own folder for this run. Open the checks in the panel and compare what each one puts there before reading.

:::predict

## Use a directory per test

The function receives a path. Return None if the file is missing. Otherwise return an ordered list of trimmed IDs and skip blank lines. Handle only FileNotFoundError.

Use `path.read_text(encoding="utf-8").splitlines()` for the lines of a small file. Revisit F08 for streaming large files.

:::isolated

## Who cleans up?

Imagine reusing one directory for the present and missing cases. If the first test creates the file, what will the second find?

:::review
