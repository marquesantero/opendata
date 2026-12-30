## Why did a deleted sale return?

A new build removes the key on DELETE. Run the checks and inspect row 6. Compare it with the build that keeps a deletion marker, called a tombstone.

:::step-1

Row 6 adds the $120 from E01 back in, taking the balance from $140 to $260. Discarding the DELETE version cost the job its way to recognize the stale event. Include the deletion followed by the older event in one continuous integration (CI) test.

## How can a test reproduce the incident?

The test reads the actual exercise data. Stop at row 5 and replay the whole file twice. Edit the list of limits to represent all three passes.

:::step-2

A unit test may check only DELETE. Integration also covers the file, replay, rejection of the old event and deduplicated quarantine.

## Who can release this build?

Try promoting the broken build. Select the fixed version, run CI and approve the release. Change the code again. Does the old approval still apply?

:::step-3

This continuous delivery workflow requires human approval for production. Record the artifact, checks and decision. Actual policies vary by team.

## Code is back. What about the balance?

In a separate incident, the broken build went live before the test existed. Revert the code and inspect the dashboard. Now restore the data edition. Compare both actions.

:::step-4

Pause incoming runs, restore code and data, reconcile the balance and notify affected consumers before resuming the schedule.
