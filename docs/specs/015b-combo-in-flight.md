# 015b: the combo in Flight
Version 3 (2026-12-22): a right click is the kick (015a version 5), so reading 8 and "Out of scope" say kick instead of knock-away; nothing else changes.
Version 2 (2026-12-22): **approved by the user for building** after 015a: "Yes, take them", the builder's pick on every open card of the spec page. That rules reading 15 as written; nothing else changes.
Version 1 (2026-12-22): first version. It follows the draft the user played (log Runs 309 and 310). Built after [015a](015a-four-hit-combo.md) has passed.

Builds on [014](014-normal-flight.md) and 015a.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
In **Flight** he is rarely at arm's length and at the right height, so strikes pass the **Enemy** by. The first strike now carries him there, "so that it lands more cleanly", and the rest stay on the **Enemy**, because "the combo mid flight drops" (the user).

## Behaviour
1. **The swing is a dash.** **Spirit Warrior** hovers a few metres from a **Brute**, a little above it, aims at it and clicks. He dashes to it, stops at arm's length and at a height where his strikes meet it, and the swing lands as he arrives. The dash is short, so an **Enemy** his kick has just sent flying is out of its reach: he has to fly after it. With nobody there he makes a short dash the way he aims, and the swing hits nothing.
2. **The combo stays on its Enemy.** The player goes on clicking while the **Enemy** moves, a move key is held or the camera turns. For the liver punch, the elbow and the kick he turns to the **Enemy** he is hitting and closes a small gap to it by himself. After a strike that hits he stays by it until he is back in his guard. The player leaves by not clicking, by looking well away, or with the feet beam.

## Acceptance criteria
1. In **Flight**, with an **Enemy** a few metres away and the aim on it, one left click brings him to arm's length and the swing hits. This holds from the same height, from above, and from right over its head.
2. Four clicks after that start at a steady pace (reading 13) land all four strikes on a **Brute** and on a **Ninja**, standing or moving.
3. At that pace all four strikes land with W, A, S or D held, with Shift and W held, and with the camera turned up to about 70 degrees to either side during the combo.
4. The dash does not reach an **Enemy** clearly further away than its reach, or clearly beside his aim. He then dashes a short way along his aim, up or down too, and hits nothing.
5. Straight after the kick has thrown an **Enemy** across open ground, a click does not bring him to it, neither while it flies nor where it lands.
6. From the click until the strike lands the move keys, Space and X do not move him. After a strike that hit nobody they work at once; after one that hit, when he is back in his guard.
7. Looking well away from the **Enemy** (behind him) and clicking, the strike goes where he looks and he is not pulled to the **Enemy**.
8. The feet beam breaks off the dash and the combo, as in 015a criterion 10.
9. After the combo he is still in **Flight**. The dash never takes him through the ground, a box, a **Pillar** or an **Enemy**, nor out of the **Stage**.
10. In the dash and while he closes a gap his body does not tip over sideways. 015a criterion 11 holds here too, but for the standing foot.
11. On the ground and in a jump there is no dash and no aim assist: 015a holds as it is.
12. Which **Enemy** the dash takes, where it stops, and when the assist lets go are plain logic with automated tests that run without a browser.

## Numbers
| What | Value | Whose |
|---|---|---|
| Reach of the dash, to the **Enemy**'s edge | 6 m | Tuning |
| How far beside his aim the **Enemy** may be | 15 degrees | Tuning |
| Dash with nobody there | 3 m | Tuning |
| When the dash starts and ends, after the click | 0.06 s and 0.24 s | Tuning |
| Gap he leaves to the **Enemy**'s edge | 0.75 m | Tuning |
| Aim assist, longest gap to the **Enemy**'s edge | 4 m | Tuning |
| Aim assist, top speed | 35 m/s | Tuning |
| Aim assist lets go when he looks this far away | 100 degrees | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

The first dash (10 m reach, 30 degrees) was "a bit too OP" (the user); these are the weaker values the user then played.

## Readings (settled now, so the checks and the build agree)
1. **Who the dash takes:** of the **Enemies** in reach, the one nearest to the middle of his aim. A tall **Enemy** need not be aimed at in its middle: any part of its height counts. An **Enemy** still flying from a push is not taken (in the draft it could be).
2. **An Enemy that moves during the dash** is followed.
3. **Already at arm's length,** the dash only sets his place and height.
4. **No waiting time** between dashes, other than the strikes' own times.
5. **The Enemy he is hitting** is the one the dash took. If the dash took nobody, it is the first one a strike of this combo hits. It stays the same until the combo ends.
6. **The assist lets go** when that **Enemy** is gone, is flying from a push, is further than the longest gap, or he looks too far away. A strike then goes the way the camera faces, level, and he hangs still until it would have landed.
7. **Two Enemies:** a strike still hits every **Enemy** in its reach, but he turns and moves only to the one of reading 5.
8. **Right click in the middle of a combo:** the kick goes to the **Enemy** he is hitting, while the assist holds. A right click with no combo goes level, the way the camera faces, as today.
9. **A hit that throws him** ends the dash: he is thrown as today.
10. **Something in the way** (a box, a **Pillar**, a wall): he stops at it or slides along it; the swing can then miss.
11. **Early clicks** are remembered as in 015a.
12. **F while a strike holds him** ends **Flight** as today; the strike goes on as in a jump.
13. **The steady pace** is about 3 clicks a second, or faster. With slower clicks and a move key held he can fly out of the assist's reach before the next click; that strike then misses. That is not a fail: the player flew away.
14. **This dash is not Dash.** It is part of the swing and uses no **Dash** charge. 014 reading 4 still holds: in **Flight** Shift means fast.
15. **The camera** never turns by itself: the aim assist turns only **Spirit Warrior**. (Ruled by the user, 2026-12-22; the camera update keeps to it.)

## What this replaces
- **015a reading 9,** the half about **Flight**.
- **014 criterion 9:** still holds; the strikes now also move him.

## Out of scope
- Aim assist on the ground, for a right click with no combo, or for shots.
- A waiting time or a ki cost for the dash.
- What the **Enemies** do about a flying fighter.
