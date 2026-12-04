# Unfinished mechanics

Mechanics the user has asked for that cannot be built yet, because they wait on something that does not exist. Each spec that adds one of these removes it from this list.

The four "empty place in the **Enemy** base" rows live in code as `ENEMY_SLOTS` in `src/sim/enemies/enemy.ts`: `reactToView`, `reactToShadow`, `scaledNumbers` and `defeatRunPoints`. Each one is there and does nothing yet.

| Mechanic | What the user wants | Waits on | First named in |
|---|---|---|---|
| Losing upgrades on death | At zero health the **Character** loses its **Run Tree** upgrades | the **Run Tree** | [004](specs/004-combat-brute.md) |
| Keeping upgrades on death | **Mastery Tree** upgrades stay after death | the **Mastery Tree** | [004](specs/004-combat-brute.md) |
| Return to **Character** select | The framing says death ends the **Run** and returns to **Character** select; 004 respawns the **Character** instead | **Character** select | [004](specs/004-combat-brute.md) |
| Lifesteal | Upgrades that heal the **Character** when it deals damage | the **Run Tree** | [004](specs/004-combat-brute.md) |
| Attacks for each **Character** | Attacks depend on the **Character**; 004 only gives the test **Character** a punch and a ranged slash | a second **Character** | [004](specs/004-combat-brute.md) |
| **Summon** | The player adds chosen **Enemies**; 004 spawns the **Brute** at random spots instead | the **Summon** spec | [004](specs/004-combat-brute.md) |
| **Run Points** on a defeat | Defeating an **Enemy** gives **Run Points**; the **Enemy** base has an empty place for it | the **Run Tree** | [004](specs/004-combat-brute.md) |
| **Enemy** reaction to the player's view | Each **Enemy** reacts to whether the player's camera sees it; empty place in the **Enemy** base | the Ninja (006) | [004](specs/004-combat-brute.md) |
| **Enemy** reaction to shadow | Each **Enemy** can use natural shadow; empty place in the **Enemy** base | the Ninja (006) and pillars on the test **Stage** | [004](specs/004-combat-brute.md) |
| Scaled **Enemy** numbers | Some **Enemies** scale with the level played; empty place in the **Enemy** base | levels, and the Rival (later, no number yet) | [004](specs/004-combat-brute.md) |

## Known issues

Defects the user accepted for now. The tester found them; they are not fixed yet.

| Issue | What happens | Found in | User's call |
|---|---|---|---|
| **Brute** parks on the **Character**'s head after a step-off | The **Character** stands still about 1 m from a face of the 3 m box. The **Brute** walks off the box top onto it and stays standing on its head instead of sliding off (spec 005 item 2). It does not attack. It stays until the **Character** walks out from under it. Seen 2 times in about 95 step-offs, both at the same box face, with the **Brute** about 0.4 m off the **Character**'s centre towards the box. | [verify run 4](evidence/005-brute-feel-4.md) | 2026-12-04: accepted as a known issue; 005 goes to a PR without a PASS this once |
