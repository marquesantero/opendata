## Who received the boxes?

A list of counts doesn’t tell us where deliveries went. The team added a batch code (`lot`) and a collection point (`hub`). N means north and S means south. Enter N in the filter to isolate the northern deliveries.

:::batches

:::check

## A record with named fields

Take one receipt, `{"hub": "N", "boxes": 8}`. You can look up the box count by name. To the left of the colon is a **key** like `"boxes"` and to the right is its **value**, here `8`. The braces enclose a **dictionary** of these pairs. We’ll call each receipt `row` in the code.

To read a field, put its name in quotes inside square brackets. Try `row["lot"]` first.

:::lookup

## A list of dictionaries

The outer brackets hold three records. Each time through the loop, `row` receives a whole dictionary. Use `==` to compare the location with the code you want.

:::north

## Follow the lookup

In `rows[1]["boxes"]`, select the record at index 1 first. Then look up its quantity.

:::predict
