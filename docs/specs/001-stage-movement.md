# 001 · Movement in a Stage

Status: v4 approved by the user on 2026-12-02, including the numbers below.
Changed in v2: the user's vision is that the player has a lot of freedom and feels strong, so the base movement is a very fast run.
Changed in v3: the user decided that jump and dash are both part of the base movement.
Changed in v4: the user said crossing the Stage in 5 seconds is too fast. The speed here is only the starting speed: a bit faster than a regular survivor in Risk of Rain 2. Each **Character** gets faster in its own way later.
Framing: [docs/framing.md](../framing.md), definition of done items 1 and 3. Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

Every later feature (combat, **Summon**, **Boss**, trees) happens while the **Character** moves through a **Stage**. This spec builds that base first, so the feel of movement can be judged before anything is stacked on it.

## Behaviour

1. Opening the game in a desktop browser shows one 3D **Stage**: flat ground with a few obstacles and clear edges.
2. One placeholder **Character** stands in the **Stage**. A simple shape is enough; real art is out of scope.
3. The camera sits behind and above the **Character** (third person) and follows it.
4. The player moves the **Character** with the keyboard. Direction is relative to where the camera faces.
5. The player turns the camera with the mouse.
6. The base movement is a run, a bit faster than a regular survivor in Risk of Rain 2. This is the lowest speed; each **Character** gets faster later in its own way.
7. The **Character** speeds up and slows down over a short time instead of starting and stopping instantly.
8. The **Character** can jump, including while running, and lands back on the ground.
9. The **Character** can dash: a short, very fast burst in the direction it is moving. Dashes come in a few charges that refill over time.
10. The **Character** cannot walk, jump or dash through obstacles and cannot leave the **Stage** edges.

## Acceptance criteria

Each one must be checkable and able to fail.

1. The README's run command opens the game in a desktop browser with the **Stage** and **Character** visible.
2. Holding the forward key moves the **Character** away from the camera. Releasing it brings the **Character** to a stop.
3. Turning the camera with the mouse, then holding forward, moves the **Character** in the new camera direction.
4. Walking into an edge or an obstacle for several seconds leaves the **Character** inside the **Stage** and outside the obstacle.
5. The movement rules (speed-up, slow-down, direction from camera, staying inside edges) are plain logic with automated tests that run without a browser.
6. Smoothness: the game shows a frame-rate readout, and a recorded check shows it holding the target below while moving.
7. Speed: at full run, the **Character** covers the target number of body lengths per second below, within 10%.
8. Pressing jump lifts the **Character** off the ground, and it lands again. Pressing jump in mid-air does not start a second jump.
9. Pressing dash moves the **Character** a set distance quickly in its moving direction and uses one charge. With no charges left, dash does nothing until a charge refills.
10. Jumping or dashing into an edge or an obstacle leaves the **Character** inside the **Stage** and outside the obstacle.

## Numbers (approved)

| What | Value |
|---|---|
| Smoothness target | average 60 frames per second over 10 seconds of movement, in desktop Chrome |
| Keys | W A S D to move, mouse to turn the camera, Space to jump, Shift to dash |
| Time to full speed / to a stop | about 0.15 seconds each |
| Run speed | about 6 body lengths per second (a regular Risk of Rain 2 survivor sprints at roughly 10 m/s, about 5.5 body lengths) |
| Dash | about 3x run speed for about 0.2 seconds |
| Dash charges | 2 charges, each refills after about 2 seconds |
| Jumps | one jump, no double jump |

## Open questions

Settled: v2, the base run is fast and has no separate sprint. v3, jump and dash are part of the base movement. v4, the run speed is a starting speed, a bit faster than a regular Risk of Rain 2 survivor.

None. The engine is decided in [ADR 0002](../adr/0002-threejs-and-rapier.md): Three.js + Rapier, so acceptance check 5 runs on the real simulation in Vitest.

## Out of scope

- **Enemies**, combat and health.
- **Character** select (only one placeholder **Character** here).
- **Run Tree**, **Mastery Tree**, **Summon**, **Exit**, **Boss**.
- Getting faster: each **Character**'s own way of growing its speed comes in a later spec.
- Art, animation, sound.
- Gamepad and touch controls.
