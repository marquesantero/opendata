## Can your test spot a broken rule?

This time the rule is already written. Your job is to test it. The contract permits one renewal per loan.

When a check fails in a test, `assert` raises `AssertionError` so you can find the broken expectation. Python can skip assertions in optimized mode. Keep the library’s renewal checks in the program itself with `if` and exceptions.

:::predict

## Make the test fail for the right reason

The supplied function tells you whether a renewal is allowed. Check the first request and the boundary. Use `assert rule(0)` to require approval and `assert not rule(1)` to require refusal.

The panel runs your test against three implementations. True means your test raised AssertionError. Only the two faulty implementations should produce that signal.

:::boundary

## Which case was missing?

Remove each check in turn. Which fault slips through when you only check the boundary? Restore both checks before continuing.

:::review
