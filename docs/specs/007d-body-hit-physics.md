# 007d: the body hit follows its angle, and Spirit Warrior flies lying down
Version 1 (2026-12-10): first version, from the user's play-test notes on 007c (version 10, "next update") and the verify 3 ruling R4. Every number is Tuning.

Builds on [007c](007c-feet-blast-walk.md) (the feet beam and the body hit). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
The body hit should look and feel like one body striking another. Where **Spirit Warrior** hits decides where the **Enemy** flies and how far, as when one ball strikes another. While the feet beam fires, **Spirit Warrior** flies lying along its flight, head first, instead of standing upright.

## Behaviour
1. **The hit follows its angle.** While the feet beam fires, **Spirit Warrior** flies into an **Enemy**. The **Enemy** is thrown along the line from **Spirit Warrior**'s body to its own body at the moment they meet, as when one ball strikes another:
   - A square hit, straight into its middle, throws it straight along the flight, as far as today (about 14 m to where it stops).
   - A hit on its left side throws it off to the right of the flight, and less far. The more glancing the hit, the shorter the throw.
   - Flying up into it throws it up into the air. It flies in an arc, falls, lands and slides to a stop.
   - Flying down onto it drives it into the ground. Only the flat part of the push moves it, so it slides a shorter way.

   The damage (25), the stun from the stop, and one body hit per press stay as in 007c.
2. **The hit lands when the bodies touch.** A flight that meets any part of the **Enemy**'s body lands the body hit. This includes a flight slightly high that would stop on the **Ninja**'s head (007c ruling R4). A flight that only passes by, never running into the body, still gives no body hit.
3. **The flying pose.** While the feet beam fires, **Spirit Warrior**'s figure lies along its flight line, head toward the aim and feet toward the beam. Aimed level, it lies flat. Aimed steeply up, it tilts up the same way. When the beam stops, it turns upright again within a moment and falls as after a jump. The **Test Character** has no feet beam and no pose.

## Acceptance criteria
1. A square, level body hit on a **Brute** or a **Ninja** throws it along the flight, and it stops more than 12 m away (as in 007c P1).
2. A level hit whose flight passes clearly to one side of the **Enemy**'s centre, while the bodies still meet: the **Enemy** is thrown toward the other side of the flight line, and it stops clearly closer than after a square hit.
3. Flying up into an **Enemy** at about 45 degrees: its `feet height:` rises clearly higher than after a level body hit, and then it lands and stops.
4. Flying down onto an **Enemy** at about 45 degrees: it is thrown forward along the ground, and it stops clearly closer than after a square, level hit.
5. A flight slightly high, whose body would meet only the top of a standing **Ninja**'s or **Brute**'s body, lands the body hit (HP drops by 25).
6. Every body hit still takes 25 HP. The **Enemy** stands stunned for a moment from where it stops. The same **Enemy** takes one body hit per press. A flight that passes by without meeting the body gives none. The clash (whoever lands first, and the white flash) is as in 007c.
7. While the feet beam fires, **Spirit Warrior**'s figure lies along the flight: head toward the aim, feet toward the beam, flat on a level aim and tilted on a steep one. Within a moment after the beam stops, it stands upright again.
8. Opened with `?character=test`, nothing changes.
9. The throw direction and distance, and the meeting rule, are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| Throw of a square hit (to where it stops) | about 14 m, as in 007c | Tuning |
| Throw of a glancing hit | the square throw x how square the hit is (the cosine of the angle between the flight and the line between the bodies) | Tuning |
| Body hit damage | 25, as in 007c | Tuning |
| How close the bodies must come to meet | 0.3 m between their surfaces, as in 007c | Tuning |
| Time to lie down or stand up again | about 0.15 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice (for example "clearly closer than a square hit"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **"The line between the bodies"** is the line from **Spirit Warrior**'s body centre to the **Enemy**'s body centre at the step the body hit lands, in 3D.
2. **"How square"** is the cosine of the angle between the flight direction and that line: 1 straight into the middle, smaller the more glancing.
3. **"Thrown up"** means the **Enemy** leaves the ground with the upward part of the throw and falls under its own gravity. Walls, boxes, **Pillars** and platforms still stop it, as every knock-away.
4. **"Driven into the ground"**: the downward part of the throw is lost to the ground. The **Enemy** slides along the flat part only. Straight down onto it, it stays where it is, stunned.
5. **"The bodies meet"** is measured between the two bodies' surfaces (the shortest distance between their shapes), not flat and up separately as in 007c.
6. **The flying pose** is the figure's tilt only. **Spirit Warrior**'s body for walls, hits and the camera does not change.

## Out of scope
- The **Enemies'** own attacks, speeds and stun length.
- Any change to the feet beam's push, ki drain, damage ticks or keys.
- New art: the pose uses today's stick figure.
