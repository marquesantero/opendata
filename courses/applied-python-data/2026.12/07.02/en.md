## A thousand folders for a thousand trips?

In Parquet, selecting a few columns can reduce work. Splitting files by month may let a query skip whole months. Each folder with just one trip also has a cost.

Cardinality counts distinct values. To compare strategies assume one write and one file per distinct value. Each row contains month and trip ID.

:::predict

## Count files under two partition schemes

Print file counts by month and by ID, in that order. Count each distinct value once.

**What is a row group?**

Files can be divided into row groups. Each group stores values by column. Change `row_group_size=3` to 2 in the kit. Predict the group count for six records.

:::bike-files

## Compare the folders on disk

In the kit compare bytes with and without compression and read just bikes. Compare actual file counts in both directories and justify a choice.

:::review
