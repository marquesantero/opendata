## How do you catch a changed store code?

A store code went from text to a number and back to text. Did all its digits survive? Run the test and compare the actual code with the expected one on the indicated line. Fix the function and keep the tests intact.

:::failure

`assert` stops a test if a condition is false. A failure reintroduced by a change is a **regression**. Use explicit production validation because Python can disable assertions in optimized mode.

## Who tests the due date?

A unit test calls a function with known inputs. Add a test for delivery on the due date. Then change <= to < in the function, see the failure and restore the rule.

:::unit

If a broken comparison still passes, look for a missing case. This exercise looks for an assert calling status with three literal arguments, including two identical dates.

## Does the reader preserve the code all the way through?

Now the check covers file creation, reading and output. Run twice to see how a temporary folder keeps tests repeatable.

:::integration

This is an **integration test**. If it fails, inspect input, transformation and output separately. Each browser run also starts with a fresh environment.

## One command to run all tests

Functions starting with `test_` describe separate cases. Add a late-delivery test. Download program.py and optionally run `python program.py` in a terminal.

:::suite

The class groups tests. `self.assertEqual` compares actual and expected results. The report names each test. A passing suite only covers the cases you wrote.
