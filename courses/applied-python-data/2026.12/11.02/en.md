## Written or committed?

The temporary write finished. The new version has yet to be published. A reader looking for the newest folder could see unfinished work.

The checkpoint stores the next page index. Advance it only after commit. fail is the index that fails before commit, or −1 for no failure.

:::predict

## Interrupt a page before it commits

Each page has a value to add. Print the committed cursor and the sum of all committed pages, including those before this run.

**Trigger the failure**

Commit the first page. Read the second and simulate a crash before committing. Compare the visible total with your prediction. Read that page again and finish the shift.

:::bike-commit

## Recover the report using the manifest

Use the kit to stop after writing Parquet. Read the manifest before restarting. Compare recovered output with a full rebuild.

The pages contribute 3, 5 and 1. Counting each once gives 9. In this simulation, crash the process after saving 3. Try to reach 12. Then change how the total is saved and investigate why the same crash no longer duplicates a value.

:::restart

:::review
