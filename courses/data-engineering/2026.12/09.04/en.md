## Which date did we promise?

A new team wants to reproduce the on-time rate. Open the entries for due_on and delivered_on. Check definitions, owners, types and how to interpret missing dates.

:::step-1

Could a teammate calculate the rate tomorrow? The catalog should point them to the promised date and tell them who can clarify changes to its definition. Include the filters and cutoff they’ll need to reproduce the calculation.

## Who relies on this column?

Choose a source field and follow the steps to the consumer. Compare due_on with contact. Who needs notice if the deadline column is renamed?

:::step-2

Lineage describes the path taken by data. An automated catalog may miss a downloaded spreadsheet. Add known recipients of copies to the inventory.

## Can we rename due_on tomorrow?

The source will rename the deadline to promised_on. Try a direct rename and then a compatible transition. Notify the metric team and both downstream consumers. Check whether the measure still matches.

:::step-3

An alias helps during migration. Agree on a retirement date with consumers and check for remaining reads under the old name.

## How far is the field from the dashboard?

The edges table records each link once. The starter shows only the first level. Follow all paths from due_on and return the asset name and shortest distance. Sort by distance and name.

:::step-4

on_time reads the field. daily_kpi uses that classification. Both reports consume the metric. Handle cycles and limit depth before walking unknown graphs.
