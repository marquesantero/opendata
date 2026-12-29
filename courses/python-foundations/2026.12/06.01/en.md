## Where do you start reading an error?

The reader received `"3\n"`. The last character represents a line break. On the way to the ticket office, someone decided to always remove the last character. One record arrived without a line break.

A **traceback** shows the chain of calls that ended in an error. Start at the bottom with the error type. Work up to the failing line, then to the caller that supplied the argument. Panel line numbers match the editor.

:::predict

## Find the first wrong value

Run the program and follow the traceback links. Was the text already empty when the function received it? Select the line preparing the value and choose **Next visit**. Compare with the input.

The `strip()` method removes surrounding whitespace and line breaks while keeping digits. All records in this lesson represent integers.

:::diagnose

## The program finished. Is the total right?

Restore the starter and select the two-digit case. Why would merely checking that the program completed miss an incorrect charge?

:::review
