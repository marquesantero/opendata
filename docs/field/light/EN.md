# Giro and Porto · lightweight lab

You need Python 3.10 or later with SQLite 3.25 or later. Extract the whole ZIP into a new folder and open a terminal there. There are no dependencies to install. The database lives in memory. The script uses no network and leaves the CSVs unchanged.

## 1 · Before running the script

Read trips.csv. CLOSED charges a ride and VOID cancels the charge. The highest version wins for each ride. Count an exact replay only once. What would you charge for A7, B8 and C9? Work in cents.

Write down the version, status and charge you chose for each ride. Save that list. When the program prints the total, use it to check whether one ride’s amount hid an error in another.

## 2 · Giro

On Windows, use PowerShell.

```powershell
python practice.py
python practice.py --mismatch
```

If Windows cannot find python and you have the Python launcher, replace `python` with `py -3`.

On macOS or Linux, use Terminal.

```sh
python3 practice.py
python3 practice.py --mismatch
```

If the command is missing, check whether Python is installed. If SQLite is unavailable or the computer is shared, open Lab in Open Data and use the browser simulation. You do not need to change permissions.

- The script interrupts a transaction and SQLite rolls back the write. Look for rollback 0.
- Six events yield five distinct versions. A replay adds zero versions. C9 was canceled. A7 and B8 are worth 1200 each.
- The first statement matches every ride. For the second run, compare bank.csv with light/mismatch.csv. The total is still 2400, but discrepancies on A7 and B8 cancel each other out. The result is hold.

## 3 · Porto

The script simulates two partitions in memory. B8 goes to the second partition and the other rides to the first. The pair after next gives the next position to read in each partition, starting from zero.

1. Six events advance the positions to 4 and 2. Active charges total 2400.
2. With no new events, the positions and charges stay the same. The scheduler still ran a second cycle.
3. In porto/corrections.csv, version 2 of B8 is worth 950. Replaying version 1 cannot replace it. The positions advance to 4 and 4. Charges drop to 2150. Check against the original statement before releasing.

Now change 950 to 850 in a copy of the kit. Repeat the first command. Explain why charges fall to 2050 without changing the positions. Add another B8 version 2 row with a different amount. The script should stop with ValueError before reporting the total for that cycle.

SQLite and Python run the transaction, queries and comparison. The partitions and cycles are simulated. To study real service failures, open the recorded runs in P07 or use the full Linux kits.
