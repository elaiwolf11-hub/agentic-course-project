# 001 · Movement in a Stage

Status: v2 draft, waiting for the user's approval.
Changed in v2: the user's vision is that the player has a lot of freedom and feels strong, so the base movement is a very fast run.
Framing: [docs/framing.md](../framing.md), definition of done items 1 and 3. Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

Every later feature (combat, **Summon**, **Boss**, trees) happens while the **Character** moves through a **Stage**. This spec builds that base first, so the feel of movement can be judged before anything is stacked on it.

## Behaviour

1. Opening the game in a desktop browser shows one 3D **Stage**: flat ground with a few obstacles and clear edges.
2. One placeholder **Character** stands in the **Stage**. A simple shape is enough; real art is out of scope.
3. The camera sits behind and above the **Character** (third person) and follows it.
4. The player moves the **Character** with the keyboard. Direction is relative to where the camera faces.
5. The player turns the camera with the mouse.
6. The base movement is a very fast run. The player should feel free and strong, not slow or heavy.
7. The **Character** speeds up and slows down over a short time instead of starting and stopping instantly.
8. The **Character** cannot walk through obstacles and cannot leave the **Stage** edges.

## Acceptance criteria

Each one must be checkable and able to fail.

1. The README's run command opens the game in a desktop browser with the **Stage** and **Character** visible.
2. Holding the forward key moves the **Character** away from the camera. Releasing it brings the **Character** to a stop.
3. Turning the camera with the mouse, then holding forward, moves the **Character** in the new camera direction.
4. Walking into an edge or an obstacle for several seconds leaves the **Character** inside the **Stage** and outside the obstacle.
5. The movement rules (speed-up, slow-down, direction from camera, staying inside edges) are plain logic with automated tests that run without a browser.
6. Smoothness: the game shows a frame-rate readout, and a recorded check shows it holding the target below while moving.
7. Speed: running straight across the **Stage** from edge to edge takes no longer than the target below.

## Proposed numbers (need the user's OK)

| What | Proposal |
|---|---|
| Smoothness target | average 60 frames per second over 10 seconds of movement, in desktop Chrome |
| Keys | W A S D to move, mouse to turn the camera |
| Time to full speed / to a stop | about 0.15 seconds each |
| Run speed | crossing the **Stage** edge to edge in about 5 seconds |

## Open questions

- **Jump and dash:** part of the base movement, or later as **Techniques**? (Settled in v2: the base run is already very fast, so there is no separate sprint.)
- **Engine / 3D library:** not chosen yet (see the framing). This spec does not depend on the choice, but building it does.

## Out of scope

- **Enemies**, combat and health.
- **Character** select (only one placeholder **Character** here).
- **Run Tree**, **Mastery Tree**, **Summon**, **Exit**, **Boss**.
- Art, animation, sound.
- Gamepad and touch controls.
