## A catalog without duplicates

A partner resent part of the catalog. This time a repeated code means we received the same ticket again. The crew needs two lists, one to publish and one to investigate.

In `["B", "A", "B", "B"]`, B got there first. Sorting would put the matching codes together, but who would appear to have arrived first? Keep the arrival order and set aside each repeat of B for investigation.

:::predict

## Build both lists

Use `in` to check a set. For each incoming code, first decide whether it has appeared. Then update the set and the appropriate list.

Every code in this file is filled in. Follow one pass through the loop at a time and note which list receives each code. In F08 you’ll compare this approach with a shorter way to build a list, a **list comprehension**.

:::catalog

## Can counts be misleading?

Count both lists. Why must their sizes add up to the input size? Give an example where the count works but the order is wrong.

:::review
