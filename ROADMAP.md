# Detour roadmap

## Working today

Close (6, 4), then (6, 1). On the default route the last delivery moves from 16 to 22 to 28 simulated seconds.

A fixed dispatch order can strand a robot despite the existence of a feasible schedule.

## Next experiment

**Document a priority conflict.** Start from Bay 04, close (12, 1) and record each robot’s status. Explain why a complete path for a single robot can still fail with reservations.

## Later possibilities

- Show the earliest conflicting reservation beside each failed route.
- Would selecting a priority order at each closure improve completion without excessive search time?

These are open research questions and proposals. Timing depends on the evidence and available contributors. [Share a finding](https://github.com/walidsharif-dev/detour/issues/new/choose) or see the [portfolio roadmap](https://github.com/walidsharif-dev/walidsharif-dev/blob/main/ROADMAP.md).
