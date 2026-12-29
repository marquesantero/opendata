## One address at a time

Each number in `[7, 5, 0]` represents one address. The van holds six boxes and returns to base between addresses. Skip addresses with no boxes. All entries are nonnegative integers.

:::route

:::sequence

## A correct result can mislead

A teammate suggests calling `trips(sum(values))`. For `[6, 6]` it gives the two trips you expected. Move one box from the second address to the first. Which counts stay the same?

:::predict

## Test your plan

Complete the line inside the `for` loop. Use `trips` for the current value. The check calls `route` with other lists. If the first example passes but another fails, open its comparison and work it out by hand.

:::route-total

:::solve-route-total

## Will the shift be long enough?

The shift allows four trips. The forecast changed to `[13, 7]`. Before confirming the shift, work out how many extra trips you need.

:::check

:::why
