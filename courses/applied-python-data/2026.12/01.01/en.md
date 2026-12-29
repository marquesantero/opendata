## Was the station empty?

At 8:15 AM, Lia arrives at station 007 and finds no bikes. At 8:30 AM, a coworker asks if it’s still worth walking over. You open the dashboard and see a question mark. What would you tell them?

The station should send a **reading** every 15 minutes. Each reading tells you how many bikes were there at that instant. At 8 AM there were two. Fifteen minutes later the sensor reported zero.

At 8:30 AM the station lost its signal. Python uses `None` for that slot in our list. At 8:45 AM a new reading came in showing one bike.

:::predict

## Compare 8:15 and 8:30 AM

Select both times on the panel. At which time could you have told your coworker the station was empty?

**Follow both counters**

The editor supplies the `stock` list for each case. Click **Run**. In the first case, `3 1` means three readings came in and one showed zero bikes. Step through the code and watch `seen` and `empty` when the loop reaches `None`.

**Try a shortcut**

Change only `if count == 0:` to `if not count:`. Before you run it again, predict what will happen in the **Offline** case. Python treats both zero and `None` as false in this condition. What misleading alert could that trigger? Restore the comparison and check all three cases.

:::bike-stock

## What would you tell the team?

Write one daily report row with the station ID, date, scheduled slots, readings received and readings showing zero bikes. The download button saves your code and the data for the selected case. For activities outside the browser, download the kit from the course page and follow its README.

A coworker wrote that the station was empty for half an hour. Which readings support that claim? Rewrite the message using only what you could confirm.

:::review
