## Can you reproduce yesterday’s report?

Yesterday’s cash report differs from the one on screen today. The team kept both editions in `published`. Look up their cutoff dates and the reason for the update in `releases`. Which edition would reproduce what you saw yesterday?

:::versions

Each snapshot keeps rows known by its cutoff. An event can appear in both releases. The published key is the pair of release and event. Open setup SQL to see how each copy was created.

## Why did cash go over a thousand dollars?

Someone summed both February versions. Separate them and return each release code and its total in publication order.

:::compare

$1,040 adds two readings of the same period. Label the dashboard with its release. Here $530 reproduces the first report and $510 shows the revision.

## Which row changed between releases?

Compare editions by event ID. Run the full join and then try an inner join. Which hides an added event?

:::delta

NULL in old_amount means E09 was missing from the earlier copy. Zero is used only for the difference. If dates can change, compare them too.

## What if the source changes after publication?

In a test copy change the refund to −$30. Inspect the closed editions and the current source. Write a brief note about what would justify a third release.

:::replay

Live results change. The snapshots preserve what was sent. Before another release, confirm the correction with Finance, record the rule version and notify report users.

:::model-release-note
