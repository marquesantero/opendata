## The balance changed but the entry failed

The test account starts at $630. A customer starts a $40 deposit, then cancels before confirming. Predict the balance after `ROLLBACK` and follow it through the simulation. When does it change?

:::rollback

A **transaction** groups changes that must happen together. BEGIN starts the group. ROLLBACK undoes the whole group. Here we explicitly chose to cancel.

## What must change together?

Replace ROLLBACK with COMMIT. Check that both the balance and entry count change. The account and ledger are practice tables separate from orders.

:::commit

Committing the two writes together gives atomicity. The database cannot infer a business rule if a statement is omitted. Check the result too.

## Can the manager see the deposit yet?

A is the cashier. B is the manager’s screen. Run the four actions in order. Both connections stay open between actions. Observe B before and after the commit.

:::sessions

DuckDB uses snapshot isolation. A can read its own writes. B starts a fresh query for each read and sees the latest committed version. A blocked reader would wait. Here B reads the previous version.

## How do you prevent a half-posted deposit?

Entry 1 already exists. Try the same deposit again. The database rejects the duplicate key. Use ID 2 for a new $40 deposit.

:::constraint

The error prevents COMMIT. This lab discards the connection when resetting the example. In an application, catch the error, roll back and verify whether the original operation committed before retrying.
