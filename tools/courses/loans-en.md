# Library closing report · Project P12

Use Python 3.10 or later. This project uses the standard library only. No packages are needed. Create a new directory, extract the ZIP and open a terminal in the folder containing this guide. Read code from another person before running it.

Start with `events.csv`. Count the first data row as position 1. Follow copy B. When you reach its first return, is B on loan? Mark your decision and continue to the last row.

## Start in an empty folder

The starter files include data, tests and this guide. Write the four modules below. If you downloaded your project from the editor, the four files are already there. Check that rules.py contains your function and all the definitions it needs.

1. In reader.py write read(file). Take an open file. Use csv.DictReader and yield (code, action) pairs of trimmed strings. Keep leading zeros, duplicates and empty fields. The sample CSV uses UTF-8 and always has both columns.
2. In policy.py set LIMIT = 1. The allow(n) function returns True when n is less than LIMIT.
3. In rules.py define process(movements, allow). Iterate through the pairs once. Each call starts with no loans. Return a tuple with the active dictionary and the list of refused positions, starting at 1. Keep file access outside this module.
4. In main.py open events.csv next to the script with encoding="utf-8" and newline="". Inside the with block, pass the generator and policy function to process. Then write report.json in the same folder in UTF-8 with keys active and rejected. Use the __name__ guard for the entry point.

OUT checks out an available copy with zero renewals. IN returns an active copy. EXT renews an active loan when policy allows it. Reject unknown actions, empty IDs and impossible transactions without changing the balance. Checking a copy out again after a return starts at zero.

## Run and verify

Linux and macOS

```sh
python3 -m unittest -v
python3 main.py
```

Windows with the Python launcher

```powershell
py -3 -m unittest -v
py -3 main.py
```

For a missing module, check the filename and your working directory. Read the test file before implementing the rules. Run the four tests, open report.json and compare the contents, ignoring key order.

```json
{"active": {"A": 1, "B": 0}, "rejected": [2, 4, 6]}
```

## Hand off the project

Add your own test with two active copies. Ask a second person to run the project in another empty folder. Change only LIMIT to 2 in policy.py and repeat both commands. A should end with 2 and refusals should become [2, 6]. Each run replaces report.json. Keep both outputs before restoring LIMIT = 1.

Record the Python version, commands, first point of confusion and the change you made to the guide. Include the modules, tests, data and outputs. Leave out virtual environments, personal paths and real records. See LICENSE for usage terms.
