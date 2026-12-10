# 007d: the body hit follows its angle, and Spirit Warrior flies lying down
**Version 7: the user's rulings after verify 2, 2026-12-10** (the verify 2 page: ARMS A, INC2 A): the superman arms and four INCOMPLETE checks pass; no behaviour changes. See "Verify 2 rulings".
**Version 6: the user's rulings after verify 1, 2026-12-10** (the verify 1 page: L1 A, C7b A, INC A, POSE A): in flight **Spirit Warrior** holds a superman pose with no walk cycle (behaviour 3, criterion 8); a slight graze is still a body hit; five INCOMPLETE checks and the pose-measure checks pass. See "Verify 1 rulings".
**Version 5: the user's answer on D13, 2026-12-10** ("I meant agreed with the old hub on D13 that a stun is the same as a knockaway as in both the enemy can't move in that regard"): D13 stands as written; no behaviour changes.
**Version 4: the user's follow-up on D9, 2026-12-10** (the D9 page: "For D9b: make it 2 different lines"): the F3 `speed:` line keeps the ground speed, and a new `speed 3D:` line under it shows the full speed; criterion 6 reads `speed 3D:`. D7 was confirmed ("D7 you read correctly"). See ruling D9b.
**Version 3: the user's rulings on the tester's v2 wording items, 2026-12-10** (the wording page: D1-D8 and D10-D13 as the builder picked; D9 A, the F3 `speed:` line shows the speed in 3D); see "Wording rulings". Criterion 5 now follows the speed (D1), and the F3 `speed:` line changes (D9).
Version 2 was approved by the user on 2026-12-10 (the v2 page: V1 A, the push builds speed and the damage and throw scale with it; OK2 Yes, with the picture's picks: the ball-on-ball throw, **Spirit Warrior** keeps flying, the pose along the flight). Version 2 (2026-12-10): the user's addition after seeing the picture of the plan: "it would be cool if the damage scaled based on your speed". Today the push is always 20 m/s, so the push now builds speed the longer it is held, and a faster hit takes more HP and throws farther (behaviour 1, readings 7-8, three Tuning numbers). Version 1 (2026-12-10): first version, from the user's play-test notes on 007c (version 10, "next update") and the verify 3 ruling R4. Every number is Tuning.

Builds on [007c](007c-feet-blast-walk.md) (the feet beam and the body hit). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
The body hit should look and feel like one body striking another. Where **Spirit Warrior** hits decides where the **Enemy** flies and how far, as when one ball strikes another. While the feet beam fires, **Spirit Warrior** flies lying along its flight, head first, instead of standing upright.

## Behaviour
1. **The hit follows its angle.** While the feet beam fires, **Spirit Warrior** flies into an **Enemy**. The **Enemy** is thrown along the line from **Spirit Warrior**'s body to its own body at the moment they meet, as when one ball strikes another:
   - A square hit, straight into its middle, throws it straight along the flight, as far as today (about 14 m to where it stops).
   - A hit on its left side throws it off to the right of the flight, and less far. The more glancing the hit, the shorter the throw.
   - Flying up into it throws it up into the air. It flies in an arc, falls, lands and slides to a stop.
   - Flying down onto it drives it into the ground. Only the flat part of the push moves it, so it slides a shorter way.

   The stun from the stop and one body hit per press stay as in 007c.
   **Speed counts too (v2).** The push builds speed the longer Ctrl + Space is held, so a long run-up flies faster than a short hop. The faster **Spirit Warrior** flies when it hits, the more HP the hit takes and the farther the **Enemy** is thrown. At today's 20 m/s, it takes 25 HP and throws about 14 m, as in 007c.
2. **The hit lands when the bodies touch.** A flight that meets any part of the **Enemy**'s body lands the body hit. This includes a flight slightly high that would stop on the **Ninja**'s head (007c ruling R4). A flight that only passes by, never running into the body, still gives no body hit.
3. **The flying pose.** While the feet beam fires, **Spirit Warrior**'s figure lies along its flight line, head toward the aim and feet toward the beam. Aimed level, it lies flat. Aimed steeply up, it tilts up the same way. In flight it holds a superman pose: legs straight and together, both arms stretched forward past the head toward the flight, and no walking steps (v6, ruling L1). When the beam stops, it turns upright again within a moment and falls as after a jump. The **Test Character** has no feet beam and no pose.

## Acceptance criteria
1. A square, level body hit on a **Brute** or a **Ninja** after about 1 s of push throws it along the flight, and it stops more than 12 m away (as in 007c P1).
2. A level hit whose flight passes clearly to one side of the **Enemy**'s centre, while the bodies still meet: the **Enemy** is thrown toward the other side of the flight line, and it stops clearly closer than after a square hit.
3. Flying up into an **Enemy** at about 45 degrees: its `feet height:` rises clearly higher than after a level body hit, and then it lands and stops.
4. Flying down onto an **Enemy** at about 45 degrees: it is thrown forward along the ground, and it stops clearly closer than after a square, level hit.
5. A flight slightly high, whose body would meet only the top of a standing **Ninja**'s or **Brute**'s body, lands the body hit (HP drops by the body hit's speed-scaled damage; v3, ruling D1).
6. A body hit right after the press (a short hop) takes clearly less HP and throws clearly less far than one after a long run-up (about 1.5 s held); the long one takes more than 25 HP. While the push is held, the F3 `speed 3D:` line climbs, then stays at its top (v4, ruling D9b).
7. Every body hit takes at least 1 HP. The **Enemy** stands stunned for a moment from where it stops. The same **Enemy** takes one body hit per press. A flight that passes by without meeting the body gives none. The clash (whoever lands first, and the white flash) is as in 007c.
8. While the feet beam fires, **Spirit Warrior**'s figure lies along the flight: head toward the aim, feet toward the beam, flat on a level aim and tilted on a steep one. Its legs stay straight and together and its arms stretch forward past its head; its legs and arms make no walking steps (v6, ruling L1). Within a moment after the beam stops, it stands upright again.
9. Opened with `?character=test`, nothing changes.
10. The throw direction and distance, the damage by speed, and the meeting rule, are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| Throw of a glancing hit | the square throw x how square the hit is (the cosine of the angle between the flight and the line between the bodies) | Tuning |
| Body hit damage | 25 at 20 m/s, scaled by the speed at the hit (12.5 at 10 m/s, 37.5 at 30 m/s) | Tuning |
| Throw of a square hit, by speed | 14 m at 20 m/s, scaled the same way | Tuning |
| Push speed at the press | 10 m/s | Tuning |
| Push top speed | 30 m/s | Tuning |
| Time held to reach the top speed | about 1.5 s | Tuning |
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
7. **"Your speed"** is **Spirit Warrior**'s own flight speed at the step the body hit lands. The **Enemy**'s own motion does not count. The push grows evenly from the press speed to the top speed, and a new press starts again from the press speed.
8. **Damage by speed** is rounded to a whole HP and is never below 1. It can be below a finisher's 20 on a short hop; 007c's "more than a finisher" now holds for a hit at 20 m/s or faster.

## Wording rulings (version 3, the user's answers, 2026-12-10)
The tester's two-way lines in v2 (D1-D13) and the user's picks. The user's notes are quoted or paraphrased.
- **D1 (B).** Criterion 5's HP drop follows the speed at the hit, as reading 8; "25" was left over from v1.
- **D2 (A).** Surfaces within 0.3 m on a flight toward the **Enemy** count as meeting, and the body hit lands.
- **D3 (A).** "About 45 degrees" in criteria 3 and 4 is **Spirit Warrior**'s flight (its aim), up or down.
- **D4 (A).** "Clearly closer than a square hit" compares with a square hit at the same speed at the hit, so only the angle differs.
- **D5 (A).** Criteria 1 and 5 hold for both the **Brute** and the **Ninja**.
- **D6 (A).** Touching at the press, the speed at the hit is the press speed (10 m/s), about 13 HP.
- **D7 (B), confirmed by the user in v4 ("D7 you read correctly").** The body hit lands only when the flight runs into the body. Starting beside an **Enemy** and flying away is passing by, with no body hit. The user's note: the **Enemy** is still hit by the blast; the feet beam behind **Spirit Warrior** hurts what it touches, as in 007c.
- **D8 (A).** "Straight down" is an exactly vertical line only. It may be unreachable in play and is checked by unit tests. The user's note: the next update is a camera update, so a straight-down dive in play waits for it.
- **D9 (A).** The F3 `speed:` line shows **Spirit Warrior**'s speed in 3D, not only along the ground. It keeps its unit (body lengths per second). The user's note: "F3 display current speed instead ground speed". On the ground the two are the same.
- **D9b (A), version 4, replaces D9.** The user's follow-up: "About D9 I am debating myself on if those 2 speed stats need to be seperated would probably help earlier tests if it displayed 2 different speed stats"; on the D9 page: "For D9b: make it 2 different lines". The F3 `speed:` line stays the speed along the ground, as before, so earlier features' checks read it unchanged. A new `speed 3D:` line right under it shows **Spirit Warrior**'s full speed in 3D, in body lengths per second. Criterion 6 reads `speed 3D:`.
- **D10 (A).** Where the flight line and the aim differ, the figure lies along the flight line.
- **D11 (B).** "After about 1 s of push" means about 1 s of push behind the hit; only the speed reached matters, not whether the keys stay held after it.
- **D12 (A).** "Its left side" is the **Enemy**'s left as **Spirit Warrior** sees it, so it is thrown to the right, along the line between the centres.
- **D13 (A), confirmed by the user in v5 ("I meant agreed with the old hub on D13 that a stun is the same as a knockaway as in both the enemy can't move in that regard").** For an **Enemy** thrown up, the stun starts where it finally stops sliding. The user's note: from the hit on, the **Enemy** is thrown and can neither move nor attack, so the throw works like a stun until the real stun starts.

## Verify 1 rulings (version 6, the user's answers, 2026-12-10)
From the tester's report `007d-body-hit-physics-1` and the user's play-test notes on 59c7d47. The user picked the builder's pick on every item except C7b.
- **L1 (A).** The user's note: "The walking animation is played when flying instead of the superman type animation I expected". While the feet beam flies **Spirit Warrior**, there is no walk cycle: it holds a superman pose, legs straight and together, both arms stretched forward past the head toward the flight. Fixed in 007d (behaviour 3, criterion 8).
- **C7b (A): C7-BESIDE passes.** Standing beside a **Brute** and flying off sideways and slightly up still points a little at its centre, since it is taller. That slight graze is a body hit at the flight's speed (13 HP at the start speed), with a very short throw, as built.
- **INC (A): five INCOMPLETE checks pass.** C7-NEAR-PASS (by D2), C4-STRAIGHT-DOWN (by D8, unit tests only), the CL2 **Ninja** lines (they behave as in 007c), G4 (earlier tests rewritten for 007d's behaviour are allowed), C7-ONCE-NINJA (the same code as the **Brute**, which passed).
- **POSE (A).** Where the pixel measure and the look disagreed (C8-LIE-LEVEL, C8-TILT-STEEP, C8-UPRIGHT-AGAIN, C9-TC-POSE), the look decides: pass. The next full round checks the pose again with the L1 pose.
- **C7-STUN (a FAIL against D13, fixed without a ruling).** **Spirit Warrior**, still holding the beam, shoved the stopped **Brute** after its stun had started, so the stun ran out before it really stopped. Now an **Enemy** stunned by a body hit that is still being moved has its stun restarted, so the stun counts from where it really stops.

## Verify 2 rulings (version 7, the user's answers, 2026-12-10)
From the tester's report `007d-body-hit-physics-2` (0 FAIL, 5 INCOMPLETE). The user picked the builder's pick on both items.
- **ARMS (A): C8-SUPERMAN passes.** "Pass; the arms reach past the head, and the pose is fine." The tester sees the figure only from behind, so it could not see the arms past the head. The user's play-test note on 4d16a1c: "The pose is fine I played with it and it feels good".
- **INC2 (A): four INCOMPLETE checks pass.**
  - C7-ONCE-NINJA: the 4 HP drop after the body hit is a beam tick; a body hit takes at least 13 HP.
  - C6-SHORT-LONG-NINJA: the alone run's long throw hit a solid (reading 3), and the parallel run passed.
  - C6-SHORT-LONG-BRUTE: the scene was not met; it passed in verify 1.
  - CL2-ENEMY-FIRST-BRUTE: it behaves as in 007c.
- **The user's play-test notes on 4d16a1c (no change):** on the short hop vs the long run-up, "I already did it a couple of times, didn't feel weird". On throw directions: "Really hard to see because of the focus when I am flying but didn't feel like the enemy flew the wrong way". Seeing throws while flying belongs to the camera update (ruling D8).

## Out of scope
- A straight-down dive reachable in play: the camera update (ruling D8).
- The **Enemies'** own attacks, speeds and stun length.
- Any change to the feet beam's ki drain, damage ticks, direction or keys. Only its speed changes (v2).
- New art: the pose uses today's stick figure.
