# Checking totals after a JOIN

Order 1001 costs $120 and contains two items. Order 1002 costs $80 and contains one item. The register shows $200. The report shows $320.

Run the Spark SQL blocks in the same session. Both temporary views disappear when the session ends.

## 1. What was the original total?

```sql
CREATE OR REPLACE TEMP VIEW sample_orders AS
SELECT * FROM VALUES (1001, 120), (1002, 80) AS v(order_id, amount);

CREATE OR REPLACE TEMP VIEW sample_items AS
SELECT * FROM VALUES (1001, 'A'), (1001, 'B'), (1002, 'C') AS i(order_id, item);

SELECT COUNT(*) AS orders, SUM(amount) AS revenue FROM sample_orders;
```

You should see two orders and $200. Each row represents one order.

## 2. Which order appears more than once?

```sql
SELECT o.order_id, COUNT(*) AS row_count, SUM(o.amount) AS reported_amount
FROM sample_orders o JOIN sample_items i ON o.order_id = i.order_id
GROUP BY o.order_id ORDER BY o.order_id;
```

Order 1001 appears twice. Each item carries the full order amount, so the report adds up 120 + 120 + 80.

## 3. How can we count only orders with items?

```sql
SELECT SUM(o.amount) AS revenue
FROM sample_orders o
WHERE EXISTS (SELECT 1 FROM sample_items i WHERE i.order_id = o.order_id);
```

EXISTS checks whether the order has at least one item. Each order contributes once and the total is back to $200.

If two orders cost $120 each, the total should be $240. SUM(DISTINCT amount) would give you $120 because it discards equal amounts even when they belong to different orders.
