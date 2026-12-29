## One letter, two bytes

The passenger’s name is Zoë. You see three letters. To store them in a file, a program needs a rule that maps text to numbers. That rule is an **encoding**.

A byte holds a value from 0 to 255. The UTF-8 bytes for Zoë are 90, 111, 195 and 171. The last two represent ë together.

:::predict

## From screen to disk and back

Use `text.encode("utf-8")` to get bytes and `data.decode("utf-8")` to get a string back. Switch between text and bytes in the panel.

`len(text)` counts Unicode code points. Some visible symbols combine several points. These examples use precomposed letters.

:::encoding

## Twice the size?

Replace A with Á. Which measurement changes? If the source used another encoding, what would you check before reading the file?

:::review
