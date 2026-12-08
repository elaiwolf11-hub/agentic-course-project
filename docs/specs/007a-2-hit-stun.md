# 007a-2: Hit stun on Spirit Warrior's combo blows
Version 4 (2026-12-08): the user's rulings on the 2 INCOMPLETE items of short re-check 2 (I5, I6), added as readings 25-26. Spec otherwise unchanged.
Version 3 (2026-12-08): the user's rulings on the 4 INCOMPLETE items of verify round 1 (I1-I4), added as readings 21-24. Spec otherwise unchanged.
Version 2 (2026-12-08): the user's rulings on the tester's 14 wording questions (W1-W14), added as readings 7-20. Spec otherwise unchanged.
Version 1 (2026-12-08): first version, approved by the user on 2026-12-08 (draft 2: blow 5 ends the chain with a small knockback instead of a stun guard, as the user chose), from the user's request after playing 007a ("regular punches don't stun regular enemies, so it feels weird"; reference: the rush combos of an existing 3D fighting game, for feel only).

Design source: the user's request on 2026-12-08. Builds on [007a](007a-spirit-warrior-moves.md), which listed "a stagger on combo blows" as out of scope.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
Today a **Brute** or **Ninja** keeps walking, winding up and lunging while **Spirit Warrior**'s blows land on it, so the combo feels like hitting air. Each landed blow should stop the **Enemy** for a moment, long enough to throw the next blow, but short enough that it fights back soon after the player stops.

## Behaviour
1. **Blows stun.** **Spirit Warrior** faces a **Brute** at arm's length and clicks at a steady pace. Each blow that lands stops the **Brute** where it stands, with a small flinch: it does not walk, does not start a strike, and a strike it was winding up is cancelled. Clicking at a normal pace keeps it stopped from blow 1 to blow 5. When the player stops clicking, it moves and fights again a moment after the last blow. The same goes for a **Ninja** hit by a blow: it stops running, throwing or lunging for that moment.
2. **Blow 5 knocks it back a little.** Blow 5, the strongest, ends the stun and pushes the **Enemy** a short way back, much less than the knock-away, so it lands just out of reach. The player has to step in to start a new chain, and the **Enemy** gets a moment to fight back. So nobody can keep an **Enemy** frozen forever.
3. **Only Spirit Warrior's blows stun.** The knock-away pushes instead of stunning, and a stunned **Enemy** that is knocked away flies as in 007a. The **Test Character**'s punch and slash do not stun, so the old checks keep a fixed target.

## Acceptance criteria
1. As **Spirit Warrior**, a blow that lands on a **Brute** or **Ninja** makes its F3 line `Brute stunned: yes` or `Ninja stunned: yes` show at once. While it shows, the **Enemy**'s position does not change on flat ground and it starts no attack.
2. A **Brute** hit by a blow while winding up a strike does not strike: the wind-up is cancelled, and the **Character** loses no HP from it.
3. Clicking at a steady pace of about 3 clicks a second keeps `stunned: yes` from blow 1 through blow 5, with no gap between blows.
4. After the last blow, `stunned: yes` turns `no` within about 1 s, and the **Enemy** moves or attacks again.
5. Blow 5 pushes the **Enemy** back a short way: `stunned` turns `no`, `knocked: yes` shows while it slides and turns `no` once it stops, and it ends clearly less far than a knock-away alone, just out of punch reach.
6. A knock-away on a stunned **Enemy** ends the stun and pushes it as in 007a (`knocked: yes`, then `no`).
7. Opened with `?character=test`, the **Test Character**'s punch and slash never show `stunned: yes`.
8. The stun and blow 5's push are plain logic with automated tests that run without a browser. All earlier tests still pass.

## Numbers
| What | Value | Whose |
|---|---|---|
| Stun per landed blow (each blow restarts it) | 0.5 s | Tuning |
| Blow 5 push distance | about 2 m (the knock-away alone: about 6 m) | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **Stun in the air:** a **Ninja** stunned on a wall, on its grappling hook or in a jump stops its own move and falls under gravity; it does not hang in the air.
2. **Each blow restarts the stun** at its full length; stuns do not add up.
3. **The F3 lines** `Brute stunned` and `Ninja stunned` come at the very end of the panel, after every existing line, and show only while that **Enemy** exists.
4. **What "starts no attack" means:** the **Brute** starts no wind-up, crouch or leap; the **Ninja** throws no shuriken and starts no lunge. A shuriken already in flight keeps flying.
5. **Blow 5 uses the knock-away's push** with a shorter distance, so it stops at walls, boxes and **Pillars** the same way (007a criterion 4).
6. **A right click straight after blow 5** is still the finisher (007a), but blow 5 has already pushed the **Enemy** out of reach, so it lands only if the player steps in first. A finisher after blows 1-4 works as in 007a.
7. **"At once" (W1, ruled by the user 2026-12-08):** `stunned: yes` shows in the same F3 panel update as the blow's HP drop.
8. **No move while stunned (W2, ruled):** on flat ground the stunned **Enemy**'s position stays exactly the same; the flinch is drawing only.
9. **Blow 5 and the stun line (W3, ruled):** at blow 5 `stunned` may show `yes` for a moment, then `no` as the push starts.
10. **The 1 s after the last blow (W4, ruled):** counted from the moment the last blow lands (not the click), and it is 1 s or less.
11. **Fights again (W5, ruled):** when `stunned` turns `no`, the **Enemy** moves or starts an attack at once.
12. **Blow 5's push length (W6, ruled):** any push a player can clearly tell is shorter than the knock-away (the number is Tuning).
13. **"Just out of punch reach" (W7, ruled):** any distance beyond punch reach.
14. **Blow 5's path (W8, ruled):** the **Enemy** may leave the ground in a small arc, like the knock-away.
15. **Knock-away on a stunned Enemy (W9, ruled):** after blows 1 to 4, a right click is the 007a finisher with its long push.
16. **Stunned in the air (W10, ruled):** a stunned **Ninja** in the air drops straight down; it keeps no sideways speed.
17. **"No gap" (W11, ruled):** not a single F3 panel update shows `stunned: no` between blow 1 and blow 5.
18. **The stunned lines for both Characters (W12, ruled):** the lines show for every **Character**; with the **Test Character** they always say `no`.
19. **The steady pace (W13, ruled):** the stun has to hold at about 3 clicks a second only.
20. **"Starts no attack" lists examples (W14, ruled):** a stunned **Enemy** starts no action of its own at all; reading 4's list gives examples, not the full set.
21. **A lunge hit and the `throwing` label in the stun's first F3 update (I1, verify 1, ruled by the user 2026-12-08: Pass):** a **Ninja** lunge that hits in the same F3 panel update as `stunned: yes` landed before the stun. The state label `throwing` during a stun is the **Ninja**'s plan only; no shuriken leaves while it is stunned. Neither counts as an action while stunned (reading 20).
22. **The lunge's slide back (I2, verify 1, ruled: Pass):** a **Ninja** lunge that slides **Spirit Warrior** about 2 m back as blow 1 lands is 007a behaviour and is fine. To check a chain on a **Ninja**, the player steps back in after the slide.
23. **A Ninja stunned in the air (I3, verify 1, ruled: Pass):** passes on the automated tests (a stunned **Ninja** lets go of a wall and of its hook and falls); no in-game sighting is needed.
24. **Untested moments (I4, verify 1, ruled: Retry):** a blow that misses, stepping in after blow 5, and the **Test Character**'s punch at arm's length are checked again in the game in the re-check.
25. **A chain clicked faster than the pace (I5, short re-check 2, ruled by the user 2026-12-08: Pass):** a **Ninja** chain that holds `stunned: yes` from blow 1 to blow 5 with no gap passes even when some blows go out faster than reading 19's pace; the longest gaps are the ones that test the stun.
26. **Stepping in after blow 5 on a Brute (I6, short re-check 2, ruled: Pass):** passes on the **Ninja** tries, which go through the same combat code; a try that meets a leaping **Brute** is no evidence either way.

## Out of scope
- Stun from the ki blast and the energy wave (007b).
- **Enemies** stunning the **Character**.
- New art: the flinch is a simple stick-figure pose and the existing hit flash.
- Changing the combo's numbers (blows, timing, damage).
