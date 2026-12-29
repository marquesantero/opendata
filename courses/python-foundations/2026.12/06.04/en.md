## Which row needs fixing?

Each record holds a private reference and a quantity as text. Support needs to know which row to fix. Copying the whole record into the message would expose unnecessary data. Use only the fictional inputs here.

A quantity must be a positive integer. This is the **precondition** for accepting a request. Converting "0" works, but the request is still invalid. Use `raise ValueError("invalid quantity")` to signal that failure.

:::predict

## Continue after a rejection

Give support a row number they can use without seeing the private reference. `enumerate(rows, start=1)` numbers the first record 1. In `for i, (ref, text) in ...`, `i` gets the number and the other names get the fields. An **f-string** such as `f"Line {i}"` puts the number in the message.

Keep error handling inside the loop. Use a helper to convert the quantity and reject zero and negative values. Catch only `ValueError`. Build a fixed message without including the raw input or the original conversion message.

The report identifies a **data** row. The traceback points to a **program** line. Note both during your investigation.

:::report

## What should support receive?

Write a handoff note for the first batch. Include the accepted quantities, required fix and a way to test the retry. What changes if the integration failed?

:::review
