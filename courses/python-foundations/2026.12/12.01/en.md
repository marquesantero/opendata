## A file for the next shift

The library closes each shift with a report of active loans and refused transactions. Start at the input. IDs 007 and 7 identify different copies.

The UTF-8 file has a `code,action` header. Every record has exactly two fields and there are no blank physical lines. An empty ID or an unknown action still occupies a position. Keep the original order.

:::predict

## Read without deciding

The function receives an open text file. Use `csv.DictReader(file)` and yield one tuple at a time. Strip surrounding whitespace from both fields. Preserve case, leading zeros and duplicates.

The generator may wait until you ask for another row to read from the file. By then, leaving the `with` block would have closed it. Iterate inside the block that opened the file. The panel uses an in-memory file so you can compare runs.

:::movements

## What counts as the first position?

The first data record contains an invalid action. Should the report say 1 or 2? Why can’t the reader alone decide whether a return is valid?

:::review
