# 005 · Brute feel: the leap, the head, the knockback

Status: v1.13, 2026-12-14: the user ruled on old check 005-G2 (see "Reading (v1.13)"); no behaviour changes. v1.12, 2026-12-14: the user ruled on a throw that meets something on the way (see "Reading (v1.12)"); no behaviour changes. v1.11, 2026-12-13: what a **Brute** right above the **Character** does (see "Reading (v1.11)"), built together with 008b. v1.10, 2026-12-13: the user ruled that a **Brute** stuck above the **Character** is a bug (see "Reading (v1.10)"). v1.9, 2026-12-13: the user ruled on a throw that starts against a box (see "Reading (v1.9)"); no behaviour changes. v1.8 approved by the user on 2026-12-05 (v1.8: a stepped-off **Brute** that stays standing on the **Character**'s head is fine too; item 2 and criterion 2 no longer require it to come down, the user's call: "the brute standing on top of the player is a non issue and both ways work"). v1.7 approved by the user on 2026-12-04 (v1.7: the user answered the eight lines the v1.6 wording file found two-way; see "Readings (v1.7)"). v1.6 approved by the user on 2026-12-04 (v1.6: the user answered the seven lines the v1.5 wording file found two-way; see "Readings (v1.6)". Item 7 now aims at where an airborne **Character** would land as things stand at take-off, and a leaving **Brute** stands with the **Character** on its head). v1.5 approved by the user on 2026-12-04 (v1.5: the user settled the three lines the v1.4 wording file still found two-way (readings 1, 4 and 5 now say what touches, how strong the throw is and where the **Brute** rests), and made item 7, item 12 and criterion 3 match what the user had already decided). v1.4 approved by the user on 2026-12-03 (v1.4: the section "Readings (v1.4)" settles ten lines that read two ways; the user chose "Approve all"). v1.3 approved by the user on 2026-12-03 (v1.3: the leap does not adapt to a high target; it pins only a Character it can come down on from above, the user's call after verify run 2). v1.2 approved by the user on 2026-12-03 (v1.2: after playing the build, the user asked for a stronger knockback on the reach-up punch and chose "About 12 m"). v1: "Yes to all" (the recommended answers to 2a, 2b, 2c and D, and the builder's calls). v1.1: item 16 adds the **Brute** feet height and the **Character**'s "pinned" line to the F3 panel (the user chose "Add both lines"). Decisions come from the user's playtest of 004 and the brainstorm on 2026-12-03.
Builds on: [004 · Basic combat, health and the Brute](004-combat-brute.md) v1.2. This spec **rewrites** some 004 items; each one is listed under "What changes in 004". Nothing in 001, 002 or 003 changes.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md). The name stays **Brute** in the spec and the code; "like the Hulk" is only the feel the user wants.

## Why

The user played 004. The **Brute** walks at you like a slow wall. The user wants it to feel strong: it leaps at you from far away, its hits throw you, you can jump on its head to dodge it, and a box between you and its landing protects you. After 005 the **Brute** is finished; only number tuning, the real model and later systems remain.

Two bugs from 004 are fixed here first, each from a failing test: the **Brute** and the **Character** end up inside each other, and a leaving **Brute** blocked by a platform it cannot clear jumps in place forever.

The **Character** and **Enemies** are placeholder stickmen for now. Effects are described as a real anime model would show them (a pinned moment, being thrown), not as stickman tricks.

## The overlap bug: what causes it

Found before this spec was written (log Run 54, `tests/brute-overlap.test.ts`):

- Rapier 0.21 keeps a lookup of where every body is, and refreshes it only in `world.step()`. The game calls `world.step()` once, when the **Stage** is built. After that, every body is moved with `setTranslation`, which never refreshes the lookup.
- So a body that has moved is looked up where it was at build time. The **Brute** is created after the build, so it is never in the lookup at all.
- Result: the **Character** walks straight through a standing **Brute** (0.95 m inside it in the test), and a **Brute** dropping off a box falls through a **Character** that has walked away from its start spot (0.64 m inside). 004's own overlap test missed it because its **Character** never left the start spot.
- Static boxes and platforms are not affected: they never move, so the build-time lookup is right for them.
- With the lookup refreshed, the same drop stops on the **Character**'s head and slides off its rounded top.

**Contact design that follows:** refresh the lookup once every fixed step, after all bodies have moved. Then the two bodies are really solid for each other everywhere, and every contact below (standing on its head, it landing on you, stepping off onto you) is real physics contact, not a fix-up after the fact. The fix must not change how the **Character** moves on its own (all 001 to 003 tests still pass).

## Behaviour

### The two bodies

1. The **Brute** and the **Character** are solid for each other everywhere on the **Stage**, from every side, including from above. They never end up inside each other.
2. **Step-off onto the Character:** when the **Brute** walks off an edge and comes down on the **Character**, it is walking, not an attack: no pinned moment, no ring, no damage. It slides off and comes down beside the **Character** (pushed off to the side if it would otherwise stay balanced on the **Character**'s head, for example when wedged against a box face). Either outcome is fine (v1.8, the user's call): it may also stay standing on the **Character**'s head; where it ends up after a step-off is not judged.

### The leap

3. The leap is the **Brute**'s long-range attack and its way to close distance. It leaps only while chasing (never while leaving or after giving up), whenever its leap is ready.
4. **When:** the **Character** is between about 5 m and about 15 m away, measured flat. It never leaps inside about 5 m. After a leap it waits about 8 s before the next one. Between leaps it walks and hops boxes straight up as in 004.
5. **How:** head-on and straight at the **Character**, never round anything. Before take-off it crouches for a short, visible moment (*builder's call:* about 0.3 s, so the player can read it). It aims at the spot where the **Character** is at take-off and flies there in one heavy arc that peaks a bit above 4 m. It does not steer in the air: a **Character** that moves after take-off can get out from under it.
6. **Settled (2b), when no arc reaches the Character:** too far (over 15 m), too high, or something (a platform, a roof) in the way of the arc.
   *Chosen:* it checks the flight path before it leaps and leaps only when the path is clear and the spot is no more than about 4 m above its feet. Otherwise it does not leap: it walks and hops as in 004 (and gives up after about 4 s as in 004 if it still can't reach), and leaps as soon as a clear arc exists. Its leap stays ready, so it is not wasted. *The other way:* it leaps anyway, hits whatever is in the way, drops and keeps chasing. Simpler, but a **Brute** that smacks into platform edges looks broken.
7. **Settled (2c), where it lands:** the target is the spot where the **Character** is at take-off (the user confirmed this). If the **Character** is in the air at take-off, the target is the spot where it would come down as things stand at take-off: its speed at that moment and gravity, with no later key presses (v1.6, the user's call). The **Brute** commits to that spot: a dash or double jump after take-off can dodge it, like a sidestep on the ground.
   *Chosen number:* with a clear path, the **Brute** first touches down (on the ground, a box top or the **Character**) within about 1 m, measured flat, of the target spot.
8. **Settled (2a), does a leap landing make a shockwave?** 004 v1.2 says only the end of a jump the **Brute** took is a landing; a leap is a jump it took.
   *Chosen, from the user's words ("a leap is him jumping at you so it makes sense"):* yes. A leap landing makes the same ring and the same shockwave as a jump landing: 10 damage and a push, within about 3 m flat and about 1.5 m of the landing height, blocked by a box (item 13).
9. **Leap landing on the Character:** if the **Brute** comes down on the **Character**, the **Character** is pinned under it for a very short moment (about 0.2 s): it cannot move or act. Then the shockwave throws it clear (the same 10 damage and push, no extra damage), and the **Brute** comes down where the **Character** stood. The pinned moment shows as the **Character** pressed down under the weight.

### Standing on its head

10. Standing on the **Brute**'s head is a normal way to dodge it. Landing there does no damage and gives no bounce. The punch and the slash work from up there.
11. The **Brute** takes about 1 s to notice the **Character** on its head. Until then it does not react, but it stops moving the moment the **Character** lands on its head (item 12); only a wind-up that had already started carries on and swings at the air in front of it (v1.6). Once it notices, it winds up a reach-up punch: visible for 0.6 s like its normal punch, aimed straight up, 25 damage, with the reach-up knockback below (v1.2: stronger than the normal punch's). A **Character** that jumps off during the wind-up takes nothing.
12. **Settled (D), does the Character ride along?** If the **Brute** walks or hops while the **Character** stands on its head, does the **Character** move with it?
   *Chosen (v1.5, the user's call):* with the **Character** on its head, the **Brute** does not walk or hop; it stands where it is and, once it notices (item 11), punches upward. So the **Character** never needs to ride along, and stays on the head until it jumps off or is punched off. This holds for a leaving **Brute** too: out of pride it never walks home carrying the **Character**; it stops and stands at once (v1.6, the user's call).

### The shockwave and the knockback

13. **A box blocks the shockwave:** draw a straight line from the landing spot, about 1 m above where the **Brute** landed, to the **Character**'s waist. If a box or a platform is in the way, the shockwave does nothing to the **Character**. A low step (under about 1 m) does not block it. The ring still shows either way.
14. **Punch knockback:** a strike that hits throws the **Character** about 8 m, with more lift than the shockwave's push. The reach-up punch throws harder (v1.2): about 12 m, the same lift, up and away from the **Brute**. The shockwave's own push stays as in 004 (about 4 m).

### Leaving

15. **Leaving bug fix:** a leaving **Brute** that cannot get past something on its way home jumps at it for about 4 s, then stops and stands where it is. It comes again (leaves the standing state) when the **Character** is reachable.

### Debug panel

16. The F3 panel's **Brute** state also shows "leaping" and "noticing" (*builder's call*). The panel also shows the **Brute**'s feet height (like the **Character**'s) and a "pinned: yes/no" line for the **Character** (v1.1, so the leap peak, the pinned moment and an overlap from above can be read).

## What changes in 004

| 004 | Now |
|---|---|
| Item 13 / criterion 7: moves toward the **Character** in a straight line at about 80% of its run speed, with no detour | Still head-on and straight, never a detour. It walks at about 80% between leaps; the leap (items 3 to 9) is much faster. |
| Item 15: jumps straight up when a platform, a box or the **Character** above it blocks the line | Still true for boxes and platforms between leaps. A **Character** on its head is handled by items 10 to 12 instead. |
| Item 15 / criterion 9: only the end of a jump it took is a landing | A leap landing is one too. The shockwave is now also blocked by a box (item 13). |
| Item 14: a strike that hits takes 25 HP | It also throws the **Character** about 8 m (item 14). |
| Item 16 / criterion 10: leaves and walks home | It no longer jumps in place forever on the way home (item 15). |
| (Unstated in 004) the two bodies are solid for each other | Now true everywhere (items 1 and 2). |

## Acceptance criteria

Each one must be checkable and able to fail.

1. The **Brute** and the **Character** never overlap by more than about 0.05 m, in all of these: the **Character** walking into a standing **Brute** anywhere on the **Stage**; the **Brute** walking into the **Character**; the **Brute** stepping off a 3 m box onto a **Character** standing just off its face; a leap landing on the **Character**.
2. A step-off onto the **Character** makes no ring, takes no HP and gives no pinned moment. Where the **Brute** ends up afterwards, beside the **Character** or standing on its head, is not judged (v1.8).
3. With the **Character** standing still on open ground 5 to 15 m away, flat (v1.5), and its leap ready, the **Brute** shows a short crouch and leaps within about 1 s. It never leaps while the **Character** is within about 5 m. Two leaps are at least about 8 s apart. A leaving **Brute** does not leap.
4. A leap peaks a bit above 4 m above its take-off height (about 4 to 5 m) and goes straight at the **Character**: seen from above, its path strays no more than about 1 m from the straight line to the target.
5. With a clear path, a leap first touches down within about 1 m, flat, of where the **Character** stood at take-off (for a **Character** in the air at take-off: the spot of item 7, v1.6). A **Character** that runs sideways right after take-off is not landed on (the shockwave rules still apply).
6. A leap that lands on a standing **Character**: the **Character** cannot move for about 0.2 s, then takes 10 HP once and is pushed clear. Afterwards the **Brute** stands on the ground where the **Character** was.
7. A leap landing within 3 m flat of the **Character**, at about the same height and with nothing in between, takes 10 HP and pushes it, like a jump landing.
8. With the **Character** behind a box (the line from the landing to its waist goes through the box), a landing within 3 m takes nothing. Behind a step lower than about 1 m, it still takes 10 HP.
9. The **Character** can stand on the **Brute**'s head. Landing there takes no HP and gives no bounce. For about 1 s the **Brute** does not react; then a reach-up wind-up is visible for about 0.6 s and the punch takes 25 HP and throws the **Character** off, about 12 m flat on open ground (within 20%, v1.2). Jumping off during the wind-up takes nothing. A punch and a slash from up there hit the **Brute**.
10. A strike that hits throws the **Character** about 8 m flat (within 20%) and higher than a shockwave push does.
11. A leaving **Brute** that cannot clear what is on its way home stops jumping after about 4 s and stands. When the **Character** comes to reachable ground, it chases again.
12. The leap rules (when, where to, arc, cooldown), the box-blocks-shockwave line, the head notice and the knockback are plain logic with automated tests that run without a browser. All tests from 001 to 004 still pass, except where a row of "What changes in 004" replaces them.

## Numbers

All **Brute** numbers stay fixed and live in the one tuning file. The user tunes them after playing ("will test and feel it later").

| What | Value |
|---|---|
| Leap range | about 5 m to about 15 m, flat |
| Leap cooldown | about 8 s |
| Leap peak | a bit above 4 m (about 4 to 5 m) above take-off |
| Leap crouch before take-off | about 0.3 s (*builder's call*) |
| Leap landing accuracy | within about 1 m flat of the target spot, clear path (2c) |
| Highest spot it leaps to | about 4 m above its feet (2b) |
| Pinned moment | about 0.2 s, no extra damage |
| Head notice | about 1 s |
| Reach-up punch | 0.6 s wind-up, 25 damage, about 12 m knockback, same lift as the punch (v1.2) |
| Punch knockback | about 8 m, more lift than the shockwave push |
| Shockwave | as 004: 10 damage, about 3 m flat, about 1.5 m height, about 4 m push; now blocked by a box |
| Shockwave-blocking line | from about 1 m above the landing spot to the **Character**'s waist; steps under about 1 m do not block |
| Leaving, blocked | gives up jumping after about 4 s and stands |

## Approaches

How the leap gets built. The rest (the contact fix, head, knockback, box blocking, leaving fix) is the same in all three.

1. **Physics arc (chosen by the user).** At take-off, work out the launch speed that lands on the target, then fly under gravity through the same physics body it walks with. Boxes and platforms stay solid all the way. Landing on the **Character** is real contact, which the lookup fix makes reliable. Trade-off: a graze on a box edge can shift the landing a little; the path check in 2b and the 1 m number in 2c bound it.
2. **Scripted arc.** Play a fixed curve from take-off to the target with physics off. Always lands exactly, easy to shape, but it flies through platforms (breaks head-on, never through walls) and needs a fix-up after landing to avoid ending inside the **Character**, the same kind of patch that hid the overlap bug.
3. **Boosted jump.** The current straight-up jump plus a push toward the **Character**. Smallest change, but no aiming: the distance varies, so "about 15 m" and the landing number cannot be tested.

The user chose 1 on 2026-12-03, with three conditions: diagnose the overlap bug before writing the contact part (done above), settle 2a to 2c in this spec, and wait for the user's OK.

## Decisions

Settled with the user on 2026-12-03:

- The leap is the **Brute**'s long-range attack and its way to chase ("it uses it to chase and counter zoning"; "it uses the leap as a transport method to chase you"). About 8 s between leaps, the user's starting value.
- No leap inside about 5 m; aims at where the **Character** is at take-off; up to about 15 m; peak a bit above 4 m; head-on; still hops boxes between leaps ("Your assumptions are correct").
- A leap that lands on you pins you for a very short moment, then the shockwave knocks you away ("it squishes for a very short moment and then the shockwave knocks you away").
- A drop from a box is just walking: no pinned moment, no shockwave ("a drop from a box doesn't result in a squish or a shockwave since its just him walking off"). It must still never end up inside the **Character**.
- Standing on its head is a normal dodge; it takes the **Brute** time to notice; then a reach-up punch (option 3). Landing there does nothing; attacks work from there.
- Punch knockback about 8 m with more lift than the shockwave (option 2); the reach-up punch uses the same push (v1: replaced in v1.2 by about 12 m, the user's call after playing).
- A box blocks the shockwave ("Box blocks too").
- Treat the characters as real anime models when describing effects.
- After 005 the **Brute** is finished.

## Builder's calls (from the review; approved by the user with the spec)

- **No leap while the Character is on its head:** it is inside 5 m flat, so item 4 already rules it out.
- **Pin:** applies whenever the leaping **Brute** comes down on the **Character** from above, on the ground or on a box top. A **Character** in the air at touchdown is not pinned; the shockwave rules decide what happens to it.
- **Too high to come down on (v1.3, the user's call):** the leap is a fixed attack and does not rise higher for a high target. When the **Character**'s head is above the leap's peak (for example standing on the 3 m box: head at about 4.8 m, peak about 4.5 m), the **Brute** still leaps if item 6 allows it, but it cannot come down on top: it hits the **Character**'s side. That is a shockwave hit (10 damage and the shockwave's push), not a pin, and the **Brute** lands where the arc takes it.
- **Leaping down:** it also leaps at a **Character** lower than itself (for example from a 3 m box to the ground). The peak is always about 4 to 5 m above its take-off.
- **Crouch:** the target and the 5 to 15 m window are checked again at take-off. If they no longer hold (the **Character** came within 5 m, left 15 m, or the path got blocked), it does not leap, and the leap stays ready.
- **Cooldown:** the 8 s counts from take-off. A leap that never took off does not spend it. Leaving does not reset it.
- **Punch knockback:** a push with a fixed start speed, tuned to carry the **Character** about 8 m on open ground. A box or wall stops it early (criterion 10 is measured on open ground). The **Character**'s control during the push works as in 004's knockback. There is no fall damage.
- **Reach-up punch direction:** away from the **Brute**'s centre, flat; if the **Character** is right on the centre, the way the **Brute** faces.
- **"Reachable" when leaving:** the same test 004 uses to come again; nothing new.
- **Shockwave line:** only what the straight line actually crosses blocks it; a roof above the line does not. A **Character** standing on a box lower than about 1 m counts as behind a step.

## Readings (v1.4)

Ten lines that read two ways, settled by the user on 2026-12-03 ("Approve all").

1. **Pin or side hit near the peak height:** what actually touches decides, not a height comparison on paper. A leap whose feet come down on the **Character**'s head or shoulders is a pin, even if the **Brute** would then slide off (v1.5): the touch decides. A touch on its side is a side hit. A **Brute** that only falls on the **Character** without leaping (walking off a box) still does nothing (item 2).
2. **The side touch is the hit:** at the touch the **Character** takes 10 damage and the shockwave's push, wherever the **Brute** ends up afterwards.
3. **Landing accuracy after a side hit:** criterion 5's "within about 1 m" does not apply. The **Brute** ends where the blocked arc leaves it.
4. **The push of a side hit and of a pin's end:** the same strength as an ordinary leap shockwave push, with its lift. On open flat ground that throws the **Character** about 4 m; from a box top it lands farther, and that is fine (v1.5).
5. **"From above":** the **Brute**'s feet come down on the **Character**'s head or shoulders (reading 1). During the pinned moment the **Brute** rests on the **Character**'s head or shoulders, anywhere on them, and never inside it; it does not need to be centred. Where it goes once the throw starts does not matter (v1.5). A touch on the side is never a pin.
6. **One leap hits at most once:** after a side hit, the leap's own landing (for example on the box top beside the **Character**) shows its ring but does nothing more.
7. **"First touches down" (criterion 5, item 7):** the first physical contact: its feet stop falling on the ground, a box top or the **Character**.
8. **Pin damage (criterion 6):** the 10 HP comes after the pinned moment, as the push starts.
9. **"Comes down where the Character stood" (item 9):** within about 1 m of the spot, like leap accuracy.
10. **The reach-up punch (item 14):** only the distance counts (about 12 m flat on open ground); how strong the push is does not.

## Readings (v1.6)

The seven lines the v1.5 wording file found two-way, answered by the user on 2026-12-04.

1. **Where the Brute ends after a pin:** on the ground within about 1 m of where the **Character** stood (criterion 6, reading 9). Only its path during the throw does not matter (reading 5).
2. **The first second on its head:** it stops moving the moment the **Character** lands on it; only a wind-up already started carries on (item 11).
3. **A leaving Brute:** item 12 covers it too. With the **Character** on its head it stops and stands at once, then notices and punches as item 11 says.
4. **"About 4 m" (reading 4):** measured to where the **Character** first touches the ground.
5. **The airborne target (item 7):** where the **Character** would land as things stood at take-off, not where it actually lands after a later change of course.
6. **"Shoulders" (reading 1):** a touch anywhere on the upper half of the **Character**'s body counts as head or shoulders, so a leap coming down there is a pin.
7. **A step-off (reading 1, criterion 2):** walking off a box onto the **Character** deals no damage, shows no ring and gives no pin.

## Readings (v1.7)

The eight lines the v1.6 wording file found two-way, answered by the user on 2026-12-04.

1. **The airborne prediction (item 7):** a pure arc from the **Character**'s speed at take-off and gravity, as if every key were let go at take-off. A key already held does not count.
2. **What the arc comes down on (item 7):** the first surface the arc meets, such as a box top or platform on the way down, not the height the **Character** jumped from.
3. **The pin touch (v1.6 reading 6):** the **Brute**'s feet, its lowest point, come down on the **Character**'s upper half. Another part of the **Brute** touching there with its feet lower down is a touch on the side.
4. **Where it rests during the pin:** anywhere on the **Character**'s upper half, never inside it.
5. **"Stops moving the moment" (item 11):** at once, apart from its own step coming to a stop; no slowing over a short stop.
6. **A crouch under way when the Character lands on its head (item 11):** a crouch is not a wind-up. It does not carry on into a leap.
7. **"Does not react" (item 11):** no attack and no movement. Turning or looking does not count.
8. **"Take-off" (item 7, criterion 5):** the moment the **Brute** leaves the ground at the end of its crouch.

## Reading (v1.9)
The user's ruling on old check 005-D1 (008b verify 1), after watching the throw in the game: "For now slide is fine , in the future I might replace that with something cooler".
- **A throw that starts against a box or wall** may slide along its face, so it can go sideways and land short of 8 m. That is fine. Criterion 10 (about 8 m flat) judges only throws with open ground behind the **Character**.

## Reading (v1.10)
The user's ruling on old check 005-G1 (008b re-check), after watching it in the game: "It's a bug".
- **A Brute resting on a box edge right above the Character**, its feet about 1 m over the **Character**'s head, that neither attacks nor leaves, is a bug. It is not the v1.8 case, where the **Brute** stands on the **Character**'s head.
- What the **Brute** does instead: see "Reading (v1.11)".

## Reading (v1.11)
The user's answer (2026-12-13, through the hub): "תתקן עם זה את הBrute שנתקע" (fix the stuck **Brute** together with this), to the option "it comes down beside you and strikes; if it can't get down, it gives up after about 4 s and leaves".
- **When:** a chasing **Brute** stands on a box or platform, and the **Character** is below it, more than 1 m lower and close enough sideways for a strike. This covers both forms seen: hanging still over him, and hopping in place over him.
- **What it does:** it walks off the edge and comes down beside the **Character**, without hopping first, then winds up and strikes as usual. A hop means its feet rise above the box top. The F3 panel says "jumping" whenever the **Brute** is in the air, so "jumping" while it falls or slides down is not a hop. Coming down like this is walking, not an attack: no ring, no shockwave, no damage (004 v1.2, item 2 here).
- **On his head:** it may touch or stand on the **Character**'s head on the way down (v1.8 still holds for where a step-off ends), but not forever: the next line covers it too.
- **If it cannot get down:** after about 4 s over the **Character** it gives up and leaves, like any **Brute** that cannot reach him (004 item 16). Hopping meanwhile does not restart the 4 s.
- The 1 m and "close enough for a strike" are the **Brute**'s existing strike limits; no new number.

The tester's wording items V13 to V17 on these lines, settled by the builder (2026-12-13) as the build does it:
- **V13, "more than 1 m lower":** feet to feet, like the strike's own height limit.
- **V14, "close enough sideways":** the gap between the edges of the two bodies, seen from above, like the strike's own reach.
- **V15, "about 4 s over the Character":** time on his head and time hopping over him count too. If he steps out of reach sideways, the 4 s start over when the **Brute** is over him again.
- **V16, "comes down beside, then strikes":** the strike lands only with the **Brute** standing on the ground beside him, never from on top of him. Its wind-up may begin while it slides down the last metre.
- **V17, "gives up and leaves":** item 15 holds here too: a leaving **Brute** whose way home is blocked stops and stands where it is.
- No spot is known on this **Stage** where the **Brute** cannot get down, so V15 and V17 may be impossible to see in the game.

## Reading (v1.12)
The user's ruling on old check 005-D1 (008c verify 1), 2026-12-14: "A: script outdated. A throw that a box, wall or pillar stops or turns aside on the way may land short; about 8 m counts only for throws over open ground."
- This widens v1.9, which spoke only of a throw that starts against a box or wall. Criterion 10 judges only throws over open ground all the way.

## Reading (v1.13)
The user's ruling on old check 005-G2 (008c verify 2), 2026-12-14: "Yes, fix the test", to the option "the test skips a leap if the recording cut it off".
- The **Brute's** height on the F3 panel during a leap is judged only on a leap that was recorded to its end.

## Left to the builder

- How the lookup refresh is done each step (it must not move bodies on its own or change the **Character**'s movement).
- How the launch speed is solved and how the path check is shaped.
- How "pushed off to the side" works when a stepped-off **Brute** balances on the **Character**.
- The crouch and pinned-moment poses on the placeholder stickmen.

## Out of scope

- The Ninja (spec 006), the Rival and the **Boss**.
- Real 3D models, animations beyond placeholder poses, sound.
- Changing any 004 number not named here.
- More than one **Brute** at a time.
