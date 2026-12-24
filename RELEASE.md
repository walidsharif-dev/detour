# Detour v0.1.0

First experimental release candidate for this browser simulation. [Open Detour](https://walidsharif-dev.github.io/detour/) or [watch the walkthrough](https://walidsharif-dev.github.io/detour/watch.html).

## Try it

Close (6, 4), then (6, 1). On the default route the last delivery moves from 16 to 22 to 28 simulated seconds.

## Included

- A test for late reservations at a destination.
- A 36-second recording, English captions, transcript and still preview.
- A method note, public roadmap and reporting guides.

## Verify locally

Run `node build.mjs` with Node.js 24. The build checks the model and creates `dist/index.html`. Open the file in a modern browser for the offline experiment. The walkthrough and related projects use separate files.

**Scope.** A fixed dispatch order can strand a robot despite the existence of a feasible schedule.
