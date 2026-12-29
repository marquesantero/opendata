# Island ticket office · F09

Work out how many trips the crew needs for three bookings. Start with a new folder. Extract the ZIP and open a terminal in the folder containing this README. Use `dir` on Windows or `ls` on Linux and macOS. Look for A.csv, counter, wheels and requirements.txt.

Open `A.csv` and `seats.txt`. How many people need a ride? How many can board at once? A group can split across boats in this exercise. Predict the number of trips in the report.

## Before installing

You need Python 3.10 or later with venv and pip. Check your version with the first command in your section. If Python or venv is missing, stop until you have an installation that includes them. Keep the global environment unchanged.

Open counter/policy.py to see how trips calculates departures. The file counter/__main__.py reads the data and calls the rule. The source/od_fares.py file contains a copy of the teaching dependency. The wheel in wheels is ready to install offline. No upload is needed.

## At the terminal

Choose your operating system and run one line at a time. The second command creates .venv. Subsequent commands run that folder’s Python directly without activation. Stop if the diagnostic does not end in OK or the pip path is outside .venv.

### Linux and macOS

```sh
{{POSIX}}
```

### Windows · PowerShell

```powershell
{{WINDOWS}}
```

## Check your results

Open versions.txt and look for `od-fares==1.0.0`. The report.json file should show 3 bookings, 11 people and 3 trips. Check by hand with groups of 2, 5 and 4. Passengers from one group may travel on separate boats.

1. Change seats.txt to 6 and save as UTF-8 text without a BOM. Repeat the last command. Only trips should change, this time to 2. Each run replaces report.json, so keep the first output.
2. To reproduce an import error, run the last command with `-m counters` instead of `-m counter`. Check the name in the error. Correct it and rerun. If od_fares is missing, check the executable and local installation. The distribution name uses a hyphen and the import uses an underscore.
3. Extract the original ZIP in another empty folder. Follow the instructions again. The first run should be back to 3 trips.

Record the operating system, Python and package versions, commands and both outputs. Share your instructions without personal paths or .venv. Ask another person to run them in a new folder. The browser exercise does not assess this handoff.

## F08 experiment · A file a hundred times larger

Run `.venv/bin/python memory.py` on Linux or macOS. In PowerShell run `.\.venv\Scripts\python.exe memory.py`. The program creates and removes two temporary files. Every third row is a sale. You want the first two sales. Before running, predict how many rows you need.

Each output line shows the file size in records, method, sample, number of reads and peak bytes of Python allocations tracked by tracemalloc during reading. This excludes file creation and does not measure total machine memory.

All four samples are [3, 6]. With list, all values enter memory before selection. With iter, islice stops the generator after two sales. Even the 100,000-row file takes six reads. Change the limit from 2 to 4 in the call to measure. How many reads do you expect now? Compare on your own machine and record the Python version.

Open Data materials under CC BY-NC-SA 4.0. Code under MIT. See LICENSE.
