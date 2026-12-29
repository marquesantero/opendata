## Before you promise any boxes

It’s 4 p.m. and two pickup locations are waiting for a call. N requested **12 boxes** and S requested **10**. Both will take a partial delivery. Based on the nine messages you’ve received, what can you promise each location today?

The file contains only today’s deliveries and every batch has a code. Accept only N and S, with whole quantities starting at zero. Count the first valid row for each batch in arrival order. Repeated valid messages in this file carry identical data.

:::inbox

Filter by `L3`. There is an incomplete receipt and a correction. Clear the filter and sort by `id` to restore arrival order. Write down the numbers of the problem rows.

:::check

## One outcome per row

Each row has one of three outcomes. The variable `bad` counts invalid rows, `repeats` counts valid resends and `accepted` counts accepted batches. The expression `hub not in ["N", "S"]` detects other locations. With `or`, either condition is enough to set a row aside.

The program is counting batch L1 twice. Find the right place to skip the second count. A Python comment starts with `#`. It does not run.

:::audit

:::solve-audit

## Produce the output file

This editor already separates the rows. The location calculation is incomplete. Replace `0` on the line marked `# ?` with an expression that adds this quantity to the location balance. The report already includes both locations, even if one receives nothing.

:::export

:::solve-export

Copy the output starting at `hub,boxes` into a text file named `totals.csv`. Save the code as `report.py` so you can reproduce the report. Include only the three CSV lines in the data file.

## One commitment per location

Each location can only use its own boxes. The `shortage` function receives a list in N, S order and must return the total shortage. Replace the line marked `# ?` with your instructions. Use one `if` per location. Remember that `a < b` means a is less than b.

:::shortage

:::solve-shortage

## Hand over to the next shift

Before opening the example, write a three-sentence handover. State the balance at each location, explain how you handled the nine messages and specify what must happen before confirming the rest.

:::predict

:::why

:::tip

To keep going, open **Courses → Data Engineering**. In area 02 you’ll use Python with files, tests and Git. If those terms are new to you, follow the course outline in order.
