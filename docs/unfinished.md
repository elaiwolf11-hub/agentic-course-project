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
