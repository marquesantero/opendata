## Did both teams get the same result?

The teams use pandas and Polars. Row order changed and one ratio has more decimal places. Before migrating, agree on what equality means.

Rows pair a unique code with a ratio. Require identical keys. Null matches only null. For finite numbers the absolute difference may reach tol, inclusive.

:::predict

## In your browser

Print True or False. Compare lists regardless of order. Check keys before values.

**Watch for duplicates**

A dictionary keeps a single value per key. Before using it on new data compare the list length with `len(dict(left))`. What if the last two records share a key?

:::bike-equal

## Your turn

Submit the kit comparison. Include types, nulls and order. Which team could benefit from lazy execution? When would you keep existing code?

:::review
