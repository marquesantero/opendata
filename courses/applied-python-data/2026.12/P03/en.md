## The collector stopped after page two

The shift ended with two confirmed pages. On restart the server may resend the last trip. Your report must show what has been saved and which page is still pending.

What does the next shift need to pick up where you left off? `cursor` points to the next page, counting from zero, and `saved` holds the trip IDs you’ve already confirmed. Each page from the local API lists immutable trip IDs. `budget` caps the number of pages you can process on this run.

:::predict

## Simulate a crash before committing

Print the next cursor and sorted unique IDs after processing up to budget pages. Stop at the end of the list. Run collect.py in the kit to reproduce the interruption with a state file.

**Try an interruption**

In the panel read a page and simulate a crash before committing. Inspect the remaining cursor. Read again, commit and compare IDs. Make a prediction before using the editor.

:::bike-pages

## Compare a restart with a full run

Compare one full run with two separate runs. Make the collector reread the last page. Record cursors, IDs and count. Where would stopping the process be dangerous?

:::review
