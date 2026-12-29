## Final project · The 9 AM report

At 9 AM, dispatch needs to decide where to send the van. One station sent several messages about the same time slot. Another was silent all morning. Can the team have the same confidence in both bike counts?

You have a station directory and four scheduled slots per station. Each event gives the station ID, a slot index from 0 to 3, a revision and a bike count. Start by deciding what should appear in the report even if no messages arrive.

:::predict

## Follow a correction before writing code

Advance to the third event in the panel. Write down how many slots at A have readings and how many show zero bikes. Move forward one event and count again. Before opening the fifth event, decide what should happen if an old version arrives again.

**The reporting rule**

For each station and slot, keep the count with the highest revision. Equal revisions carry the same count. In the editor, ignore IDs outside the directory. In the kit, record those rejections for investigation.

Print a list of tuples sorted by station ID. Each tuple contains the ID, slots with readings, slots with zero bikes and the decision. Use `PASS` for at least three readings and `HOLD` otherwise. The decision tells you whether you have enough data to publish that station’s report.

:::bike-report

## Hand over to the next shift

Suppose the team raises the minimum to four readings. Which station changes status in the first case? Explain how that can happen without a single bike moving.

The editor checks one day of operations. Follow D12 in the local kit to prepare a handoff for the next shift. Include your code, data contract, Parquet files, SQL query and the gaps in coverage. If the run stops halfway through, where should the team restart? Supply recovery instructions and tests they can run to verify the result.

Choose a new correction and write down the expected result. Rebuild the report in a clean folder using only your instructions. Record what changed and what stayed intact. When you can, ask someone else to repeat the test.

:::review
