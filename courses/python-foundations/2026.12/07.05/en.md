## What came back from JSON?

Another team wants a JSON file containing a list of bookings. In this format, `["007", "Zoë", 2]` preserves two strings and a number. An empty input should produce `[]`, a valid JSON document.

The CSV reader is already in the editor. Add the writer and the check.

:::predict

## Close before reading back

Use `import json`. Open the destination with `target.open("w", encoding="utf-8")` inside a with block. Mode w creates or replaces the contents. Use only the temporary path provided.

Write the whole list in one call to `json.dump(data, file, ensure_ascii=False)` so the other team can read it as a single JSON document. The last option keeps accented letters visible. To check the handoff, reopen the file for reading in a separate `with` block and call `json.load(file)`.

The panel also opens the file independently. Check both the count and the contents.

:::roundtrip

## How much fits in memory?

Look at the variables just before the return. How many copies of the records can be alive at once? What would happen with ten million bookings?

:::review
