# Detour · Multi-robot pathfinding with A*

Close (6, 4), then (6, 1). On the default route the last delivery moves from 16 to 22 to 28 simulated seconds.

**[Try Detour](https://walidsharif-dev.github.io/detour/)** · [Watch the 36-second film](https://walidsharif-dev.github.io/detour/watch.html) · [Transcript](media/TRANSCRIPT.md) · [Release notes](RELEASE.md)

[![The three harbour lanes and the central bypass around a closure](media/cover.jpg)](https://walidsharif-dev.github.io/detour/)

## Run the midnight shift

Close the central lane at (6, 4). Robot 01 takes the northern bypass. The projected completion time rises from 16 to 22 simulated seconds, while the other two deliveries still arrive at 16 seconds. Move the time slider to 9 seconds to see where the routes overlap at different times.

Choose any of four destinations for Robot 01 on the middle lane. Click a lane cell or select its coordinates under **Edit a lane by coordinate**. Coordinates start at the upper left, with x increasing rightwards and y increasing downwards. Each edit replans the entire shift from midnight. Starts and assigned bays are protected. The default speed is twice real time. Pause, step and replay never change the underlying route.

Try closing both (6, 4) and (6, 1) to see a vehicle wait for a clear cell. Isolate the left end of the northern lane by closing (1, 1) and (0, 2) to get a **No route** result.

## Method

Three horizontal lanes and five connecting lanes form a network of 71 cells on a 17 × 9 grid. A vehicle can move one cell north, south, east or west per simulated second. It can also wait one second. A* ranks candidates by elapsed time plus the remaining Manhattan distance. The heuristic is a lower bound because each move can reduce that distance by at most one.

The planner reserves space in vehicle number order. A reservation prevents two vehicles occupying one cell at the same instant or swapping across an edge in the same second. Later starting cells stay protected while earlier vehicles plan. Parked vehicles hold their final cells to the 40-second deadline. Stable tie-breaking makes reruns deterministic without a random seed.

The **Open** column uses identical starts, destinations, priority and time limit with no closures. Delivery times are forecasts from midnight. The moving counter counts only deliveries completed by the displayed time. A versioned fragment carries the three simulated tracks to Lightwake, including waits. Each track contains two starting coordinates followed by at most 40 direction or wait symbols.

## Limits and next experiment

A missing geographical path gives **No route**. A shortest path longer than the deadline gives **Time limit**. **Deadlock** means the chosen reservations cannot produce a feasible schedule within the deadline even though a vehicle could complete the route alone. A stranded vehicle stays at its starting cell. Fixed priority can miss solutions that require an earlier vehicle to yield. The model omits vehicle dimensions, acceleration and turning clearance.

Compare the [six priority orders](https://github.com/walidsharif-dev/night-shift#when-a-different-dispatch-order-helps) on the same grid in Night Shift. For example, block (12, 1) to reproduce a scheduling failure in the default order.

## Follow the same shift into Lightwake

Use Bay 04 and make the closures cumulative. Send each run to [Lightwake](https://walidsharif-dev.github.io/lightwake/) at full duration. A move counts one vehicle crossing an edge. Waiting consumes time without adding distance.

| Closed cells | Final arrival | Fleet moves | Waits |
| --- | ---: | ---: | ---: |
| None | 16 s | 48 | 0 |
| (6, 4) | 22 s | 54 | 0 |
| (6, 4) and (6, 1) | 28 s | 72 | 1 |

In the last row the arrivals are 22, 28 and 23 seconds. Their sum is 73 vehicle-seconds. One of those seconds is a wait, which explains the 72 moves.

[Innovation Laboratory](https://walidsharif.com/lab/)

## Run and verify

Use Node.js 24. The build needs no package downloads, hosted model or API key.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

[The model](engine.mjs) calculates the result. [The interface](app.mjs) reads inputs and draws the view. [The build](build.mjs) combines both with the styles and shell into `dist/index.html`. Open that file directly for a single experiment. For the full journey, serve sibling project folders under their repository names. [Setup and feedback](CONTRIBUTING.md) explains how.

[Full screenshot](preview.jpg) · [Animated excerpt](media/preview.webp) · [Download MP4](media/demo.mp4) · [English captions](media/demo.vtt)

## What comes next

Start from Bay 04, close (12, 1) and record each robot’s status. Explain why a complete path for a single robot can still fail with reservations.

[Roadmap](ROADMAP.md) · [Issues](https://github.com/walidsharif-dev/detour/issues) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [Editorial Policy](https://walidsharif.com/editorial-policy/)

## Credits

This fictional experiment is part of [Night Shift](https://walidsharif-dev.github.io/night-shift/), a portfolio by [Walid Sharif](https://walidsharif.com/) in Perth, Western Australia. The project uses simulated data. The GitHub mark identifies the profile link and belongs to GitHub. The recording shows the local application with simulated inputs. The code and artwork have no general reuse licence.
