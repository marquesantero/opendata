## How could a store look up just order 1001?

A support agent looks up one purchase at a time. Build a JSON document with the order ID, store and amount for order 1001. Now look up 1002. Which field tells you whether both orders came from the same store?

:::json

A document store might use order ID as the lookup key. Here SQL only builds the JSON. Monthly sales could require many individual reads in a key-based system. Access patterns guide design.

## How much sold each month?

Read orders.csv directly. Specify a text store code to keep 007. Group by purchase month and exclude cancellations. Compare January and February.

:::month

CSV stores fields as text. The reader must interpret separators and types. `strftime` extracts year and month. The year keeps different Januaries apart.

## Do both files tell the same story?

Parquet stores the same eight orders by column with explicit types. Run the same query on both formats. Compare the results before comparing file sizes.

:::files

Parquet can read only the required columns. With eight rows, metadata may outweigh data. The displayed sizes are for whole files. They do not measure bytes scanned by a query.

## How can you find February without opening January?

Generate a suggested address for each month. Imagine each address starts the name of several objects. How would you request only February?

:::partitions

A prefix like `orders/year=2026/month=02/` helps select objects before reading. This query only designs names. No cloud service is connected. One folder per order could create many tiny files.

:::prefix-note
