# Detour

Can a fleet recover from a blocked lane?

**[Try Detour](https://walidsharif-dev.github.io/detour/)** · [Night Shift portfolio](https://walidsharif-dev.github.io/night-shift/) · [Walid Sharif](https://github.com/walidsharif-dev)

[![Detour running in a desktop browser](preview.jpg)](https://walidsharif-dev.github.io/detour/)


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

Next, evaluate all six priority orders for the same closures. Compare delivery count first, then the last delivery time, to measure how much dispatch priority matters.

## Run and verify

Use Node.js 24. There are no package downloads, API keys or runtime dependencies. Run these commands from this repository.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

Open `dist/index.html` directly for this experiment. To follow links between projects, serve sibling folders under their repository names or use the published sites. The preview in the release bundle includes all six pages in one file.

The build checks syntax, runtime data types and model behaviour before producing a self-contained HTML page. The Pages workflow tests pull requests. It publishes successful builds from main when Pages uses GitHub Actions. The standalone browser entry point is `app.mjs`, and `engine.mjs` contains the calculation model.

## Credits

Part of Walid Sharif’s Night Shift, developed with AI assistance from OpenAI Codex. The fictional data, graphics and interface were created for this project. The GitHub mark identifies the profile link and belongs to GitHub. No third-party runtime libraries, tracking scripts or hosted fonts are included.
