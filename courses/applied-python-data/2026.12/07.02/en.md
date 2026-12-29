## A thousand folders for a thousand trips?

In Parquet, selecting a few columns can reduce work. Splitting files by month may let a query skip whole months. Each folder with just one trip also has a cost.

How many folders would a month-based layout create? What about a folder per trip? Count the distinct values in the column you choose. That count is its **cardinality**. Each row has a month and a trip ID. For this comparison, assume a single write creates one file per distinct value.

:::predict

## Count files under two partition schemes

Print file counts by month and by ID, in that order. Count each distinct value once.

**What is a row group?**

Files can be divided into row groups. Each group stores values by column. Change `row_group_size=3` to 2 in the kit. Predict the group count for six records.

:::bike-files

## Compare the folders on disk

In the kit compare bytes with and without compression and read just bikes. Compare actual file counts in both directories and justify a choice.

:::review
