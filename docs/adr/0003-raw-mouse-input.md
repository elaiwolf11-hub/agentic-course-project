# Lock the mouse with raw input first

The game locks the mouse with raw input (`requestPointerLock({ unadjustedMovement: true })`), and falls back to a plain lock where the browser does not support it. A refused lock never crashes the page. This came from the user's 002 playtest: in their screen recording the camera turned 128 degrees in a single frame, with no turning before or after. Running direction follows the camera, so it felt like a teleport (log run 34, commit 74fbc0f).

The likely cause is Chrome on Windows sending one false mouse movement of hundreds of pixels while the mouse is locked. [Chromium issue 40547981](https://issues.chromium.org/issues/40547981) describes these jumps (+-400 pixels while the mouse moves slowly):
- It was closed as fixed in Chrome 64 in 2018, after a Windows update had caused it.
- Comments from 2022 and 2023 report the same jumps again on Windows 10 and 11 in Chrome 103-114, linked to mice polling at 1000 Hz.
- One commenter reports that `unadjustedMovement: true` stopped the jumps.

So it is a known, still-reported browser problem, not a proven diagnosis of the user's machine.

## Consequences

- Raw input also turns off Windows mouse acceleration, so turning may feel a little different. The camera sensitivity was tuned with acceleration on.
- Browsers without raw input fall back to a plain lock and can still show the jumps.
- No automated test can make Chrome send the false movement, and the blind tester fakes the mouse lock. Only a playtest with a real mouse checks the fix. As of run 34, the user had not done that playtest.

## Considered Options

- **Ignore single huge mouse movements in the camera code**: rejected for now. A real fast flick can also be large, so any cut-off would sometimes eat a real turn.
