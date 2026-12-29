## Zero renewals still means a loan

Track a copy with None when available or an integer when checked out. That integer counts renewals. Each day starts with no loans.

OUT requires an available copy and sets its count to zero. IN requires an active loan and releases the copy. EXT requires both an active loan and permission from the policy.

:::predict

## Decide one transaction

Return `(new_state, accepted)`. If a request is invalid, return the previous state and False. Refuse unknown actions too. Only ask the policy about EXT on an active loan.

Use `state is None` to identify an available copy. A test like `if state` treats both zero and None as false.

:::transition

## When nothing changes

Compare a return without a loan to a valid return. Both end with None. How does the program know which one to add to the rejection list?

:::review
