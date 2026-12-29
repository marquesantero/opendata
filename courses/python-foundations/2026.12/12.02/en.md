## Zero renewals still means a loan

Every copy starts the day on the shelf, represented by `None`. A checkout changes that to `0`. Zero what? Renewals on the new loan. As long as the book is out, an integer records how many times the reader has renewed it.

OUT requires an available copy and sets its count to zero. IN requires an active loan and releases the copy. EXT requires both an active loan and permission from the policy.

:::predict

## Decide one transaction

Return `(new_state, accepted)`. If a request is invalid, return the previous state and False. Refuse unknown actions too. Only ask the policy about EXT on an active loan.

Use `state is None` to identify an available copy. A test like `if state` treats both zero and None as false.

:::transition

## When nothing changes

Compare a return without a loan to a valid return. Both end with None. How does the program know which one to add to the rejection list?

:::review
