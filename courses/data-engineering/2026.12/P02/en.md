## Can I load all ten orders?

A branch resent one order and supplied an invalid price for another. Before editing `batch.csv`, work out what the branch needs to fix. Which rows would you reject? Record each line number and reason without copying personal data.

:::batch

Keep the first valid occurrence of each order. Cancellation is a legitimate status. This project checks IDs for presence, the order date and the price. The output is a small audit extract.

:::inspect

## Separate valid orders from errors

Complete the marked block in `validate`. Track accepted IDs in a set. For a repeat, use `raise ValueError("duplicate")`. Add an ID only after its fields pass validation.

:::validator

The program takes a file path. The `if __name__ == "__main__"` block calls main when you run the file and stays out of the way when tests import validate. The reader checks the header first. Errors contain only the line and failed rule. The checker also tries a bad row followed by two valid rows sharing its ID.

## What changes if you run twice?

The editor carries over your previous validator. This check calls `main` twice in the same directory and compares the files. Try the original batch and then the correction.

:::replay

This property is **idempotence**. Repeating an input yields the same final state. With the correction, only order 1004 should change from 15,000 to 15,500 cents. These local demo files are not published atomically.

## Could someone else run your program?

The branch corrected one price and resent the whole file. Would you approve a rerun? Give the evidence, a reproduction command and one condition that would make you stop.

:::handoff

Save the program, tests and all CSV fixtures together. Run `python program.py batch.csv` and `python test.py`. The test also uses invalid.csv. A human reviewer should evaluate your decision.

:::notes
