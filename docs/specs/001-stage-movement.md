# 001 · Movement in a Stage

Status: v7 approved by the user on 2026-12-02 (camera never climbs on its own; jump against an obstacle). v6 was approved earlier the same day. The numbers were approved with v4. Jump height is still open. (Later settled by [spec 002](002-superhuman-jump.md): about 2.5 m, plus one double jump.)
Changed in v2: the user's vision is that the player has a lot of freedom and feels strong, so the base movement is a very fast run.
Changed in v3: the user decided that jump and dash are both part of the base movement.
Changed in v4: the user said crossing the Stage in 5 seconds is too fast. The speed here is only the starting speed: a bit faster than a regular survivor in Risk of Rain 2. Each **Character** gets faster in its own way later.
Changed in v5: the blind tester (verify run 1) could not measure speed, jump, dash or edges from outside the game, because nothing on screen shows them. v5 adds a debug panel so the user and the tester can measure movement. Verify run 2 then found that backing into an edge put the camera outside the edge wall, hiding everything, so v5 also says where the camera may not go.
Changed in v6: verify run 4 found that dash charges refilled one after another, and the v5 wording allowed both readings. The user played it and chose that each charge refills on its own, about 2 seconds after it was used. The user also asked for an on-screen dash display, then took it back: they have their own plan for showing it to the player in a later spec.
Changed in v7: verify runs 5 and 6 showed that keeping the whole **Character** in view behind a tall obstacle made the camera climb steeply, and the user played it and found the auto-raise annoying, like a glitch. The user chose the standard behaviour: the camera only moves closer and keeps the angle the player set, at obstacles and at **Stage** edges, even if that hides the **Character**. While playing, the user also found that a jump stopped midway when pressed against an obstacle; v7 adds a check for that.
Framing: [docs/framing.md](../framing.md), definition of done items 1 and 3. Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why

Every later feature (combat, **Summon**, **Boss**, trees) happens while the **Character** moves through a **Stage**. This spec builds that base first, so the feel of movement can be judged before anything is stacked on it.

## Behaviour

1. Opening the game in a desktop browser shows one 3D **Stage**: flat ground with a few obstacles and clear edges.
2. One placeholder **Character** stands in the **Stage**. A simple shape is enough; real art is out of scope.
3. The camera sits behind and above the **Character** (third person) and follows it. When a wall or obstacle is in the way, the camera moves closer along its line instead of going through it, so it never leaves the **Stage** or enters an obstacle. It keeps the angle the player set and never climbs on its own. An obstacle may then hide the **Character**, or the camera may come so close that the **Character** is out of view; that is accepted (the user played it and found it fine).
4. The player moves the **Character** with the keyboard. Direction is relative to where the camera faces.
5. The player turns the camera with the mouse.
6. The base movement is a run, a bit faster than a regular survivor in Risk of Rain 2. This is the lowest speed; each **Character** gets faster later in its own way.
7. The **Character** speeds up and slows down over a short time instead of starting and stopping instantly.
8. The **Character** can jump, including while running, and lands back on the ground.
9. The **Character** can dash: a short, very fast burst in the direction it is moving. Dashes come in a few charges. Each used charge refills on its own, a set time after it was used, so two charges used close together come back close together.
10. The **Character** cannot walk, jump or dash through obstacles and cannot leave the **Stage** edges.
11. Pressing F3 shows or hides a debug panel. It is page text over the game (not drawn inside the 3D scene) and updates at least 10 times per second. It shows: current speed in body lengths per second, height of the **Character**'s feet above the ground in body lengths, whether it is on the ground, dash charges left, position on the ground (two numbers, in body lengths) and camera direction in degrees. The panel starts hidden.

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
9. Pressing dash moves the **Character** a set distance quickly in its moving direction and uses one charge. With no charges left, dash does nothing until a charge refills. Two dashes 1 second apart: the first charge is back about 2 seconds after the first dash, the second about 2 seconds after the second dash.
10. Jumping or dashing into an edge or an obstacle leaves the **Character** inside the **Stage** and outside the obstacle.
11. With the panel open and the **Character** standing still: speed 0, height 0, on the ground, 2 dash charges. Holding forward: speed reaches the run speed within 10%. During a jump: height above 0 and not on the ground, then back to 0. After a dash: charges drop by one, then refill. Running into an edge: position stops changing at the edge.
12. Backing into any **Stage** edge, or turning the camera so an obstacle is behind the **Character**, keeps the camera inside the **Stage** and outside the obstacle. The camera keeps the angle the player set (it only moves closer), so it does not look straight down. The **Character** may be hidden by an obstacle then, or, with the camera pulled in close at an edge or an obstacle, be out of view. An automated test checks this.
13. The panel's values come from the same simulation the game runs, and an automated test checks that they match it.
14. Running into an obstacle and jumping while still holding forward reaches about the same height as a jump in open space. An automated test checks this.

## Numbers (approved)

| What | Value |
|---|---|
| Smoothness target | average 60 frames per second over 10 seconds of movement, in desktop Chrome |
| Keys | W A S D to move, mouse to turn the camera, Space to jump, Shift to dash |
| Time to full speed / to a stop | about 0.15 seconds each |
| Run speed | about 6 body lengths per second (a regular Risk of Rain 2 survivor sprints at roughly 10 m/s, about 5.5 body lengths) |
| Dash | about 3x run speed for about 0.2 seconds |
| Dash charges | 2 charges, each refills on its own about 2 seconds after it was used |
| Jumps | one jump, no double jump (replaced by [spec 002](002-superhuman-jump.md): one double jump) |

## Open questions

Open: jump height. The user said the jump feels too low (build uses 1.6 m); the number is not chosen yet.

Settled: v7, the camera only moves closer and never climbs on its own; an obstacle may hide the **Character** (the user played the climbing camera and found it annoying). v6, each dash charge refills on its own (the user played the one-after-another version and chose this one). v2, the base run is fast and has no separate sprint. v3, jump and dash are part of the base movement. v4, the run speed is a starting speed, a bit faster than a regular Risk of Rain 2 survivor.

The engine is decided in [ADR 0002](../adr/0002-threejs-and-rapier.md): Three.js + Rapier, so acceptance check 5 runs on the real simulation in Vitest.

## Out of scope

- **Enemies**, combat and health.
- **Character** select (only one placeholder **Character** here).
- **Run Tree**, **Mastery Tree**, **Summon**, **Exit**, **Boss**.
- Getting faster: each **Character**'s own way of growing its speed comes in a later spec.
- Art, animation, sound.
- Gamepad and touch controls.
