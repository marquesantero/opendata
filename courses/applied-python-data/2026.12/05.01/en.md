## Can you calculate occupancy?

The market station has four spaces and two bikes. Occupancy is `2 / 4`, or 50%. At the park, the directory lists zero spaces and the sensor reports one bike. What would you plot?

Compare that record with a station that has space but lost its signal. One lacks a valid capacity. The other lacks a bike count.

:::predict

## Find where division fails

Run the starter code. `zip(bikes, capacity)` pairs each station’s count with its capacity. Look at the pair that stopped the first run. Then select the case with zero capacity. Does Python report the same error?

The team matches each result to a station by position. If you skip a station with a missing reading, who gets the next station’s number? Keep the fraction wherever you have a reading and a positive capacity. Use `None` to hold every other place, then print the list in its original order.

:::bike-mask

## Repeat the calculation with NumPy

Open `tables.py` in the local kit. The `occupancy` function takes four readings, `[2, None, 0, 1]`, and four capacities, `[4, 5, 4, 0]`. Write `True` or `False` for each position to show where division can take place. You’ve just built a **mask**.

With the kit environment ready, run `python tables.py`. On the first line, `shape` gives the dimensions of the arrays and `dtype` tells you how the numbers are represented. Compare your mask with the output of `print(mask)`. You can insert it just before the `return` in `occupancy`.

In `np.divide(readings, spaces, out=out, where=mask)`, the mask selects where to write into `out`. Change the last capacity from zero to four. Predict which position will change and check the new value.

:::review
