## Exit check · The first shipment

You now work for a cooperative. Each line of a text file gives the size of one box. A shipment may include blank lines, negative numbers and typos. The team wants to inspect a sample and resume the file later.

Pick a short input you can trace on paper. How would you prove the program read past a typo? Which line should still be waiting for the next person who reads from the file? Plan a test for each question before opening the editor.

:::predict

## Solve a new problem

Write `def convert(text):`. For a string accepted by int, return the integer if positive. For all other text return None. The check also calls this function on its own.

Write `def audit(file):`. Take an open file and yield one (position, result) pair per line, including invalid ones. Start at 1. Reuse convert and leave the file open.

The panel requests up to the line limit and then reads the next line itself. The last output shows that line without its final newline or None at end of file. Use the hints only if needed.

:::handoff

## Ready for Python for data?

Explain what happens for 2, x and 5 when reading two lines. What would change if a size of zero became valid?

Look for three signs of readiness. Can you write and test the conversion alone, preserve the next row and explain how a rejected row differs from the end of a file? Keep your program and note where you needed help.

:::review
