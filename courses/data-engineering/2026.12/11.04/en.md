## Can one order appear twice in cash flow?

Order 1001 had a receipt and a refund. Inspect both entries and choose a key for each data product. Identify who investigates an amount mismatch.

:::step-1

A sale followed by a refund gives you two cash movements. The second reduces the balance while preserving the record of the sale. Help the next team read those rows by documenting their meaning, key, unit of measure and update time in the contract.

## Does every consumer need an API?

Fit the delivery interface to the work. Operations reacts to changes, Finance checks an entire day and Support looks up one order at a time.

:::step-2

One domain may offer multiple interfaces under a common rule. Document version, access, how to retry and the cutoff of each delivery.

## A change turned $80 into $8,000

A producer wants to switch from dollars to cents. Try changing the same field. Then publish a parallel version, migrate both readers and retire the old one only after verifying no users remain.

:::step-3

Even with a valid schema the numbers can break. Compare normalized amounts, monitor old readers for an agreed window and retain a rollback path.

## Produce the version in cents

Prepare v2 for February 1, 2026. The starter simply renames a field. Convert values to integer cents, preserve both keys and order by event_id.

:::step-4

Finance receives three movements of 8,000, 15,000 and 9,000 cents. Together 32,000 cents equals $320.
