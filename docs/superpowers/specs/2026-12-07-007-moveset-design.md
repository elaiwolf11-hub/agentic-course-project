# Design: feature 007, Spirit Warrior's starting moveset
Date: 2026-12-07. Approved by the user. Public copy of the game parts of the design; the workflow parts that are graded are in `CLAUDE.md`.

## 1. Intent
Give the game its first real **Character**: a shonen martial-artist power fantasy (fight as if you had those powers), at the scale of a classic arena fighter's starting kit. It is the first of a roster; each later **Character** is a different power fantasy. All **Characters** are original (see `docs/framing.md`): no names, art or story from existing anime.

## 2. Goals and non-goals
Goals
- 007 ships the starting moveset in small, tested slices. The first slice, 007a-0, is also the trial run of the new builder workflow.

Non-goals (later updates)
- Upgrade trees (**Run Tree**, **Mastery Tree**), ultimates, a **Character** select screen, a second power-fantasy **Character**.

## 3. Spec rules for tester verdicts
- **Incomplete:** a check the tester cannot confirm as pass or fail does not fail the round. It is marked INCOMPLETE and the user rules pass or fail.
- Each ruling is written into the spec, with a version bump and a commit. It also counts as a turn of the specification spiral.
- **Old checks:** only the frozen old-check script runs; the judged old-check set is dropped. 006 is added to the frozen script if it is missing. When a script check fails, the user gets a self-contained report and decides whether the script is outdated (change the script) or it is a real failure.

## 4. Feature 007: the starting moveset (all confirmed by the user)
Every number is **Tuning**: the user tunes by playing, and the tester checks behaviour only.

### 4.1 Characters
- The new fighter is the default **Character**. Its in-game name is **Spirit Warrior**.
- The existing **Test Character** stays with today's moves and numbers, and the old checks run on it.
- The **Test Character** is only a debug tool, not one of the framing's 2 **Characters**. A hidden switch picks it (an F3 debug-panel key or a URL option; the 007a-0 spec names which). **Spirit Warrior** is Character 1; Character 2 comes later; the framing does not change.

### 4.2 Movement
- **Walk:** faster than the regular speed (a multiplier on today's speed, which is the regular speed). Enemies keep their speeds.
- **Jump:** higher, for this **Character** only; the regular jump stays as it is. The double jump stays.
- **Dash (Shift):** kept for every **Character**: 2 charges, 0.2 s, constant speed, no easing. The distance scales with the faster run.
- **Dash look** (this **Character** only): dash pose, stretch, fading afterimages, speed lines, a dust puff only on the ground, a camera FOV kick.
- **No enemy reacts to the dash.** The cost would grow with every new enemy.

### 4.3 Combat
- **Left click:** a combo of up to 5 hits; it resets when you stop.
- **Right click:** knock-away, alone or as the combo finisher.
- **No slashes:** the ranged slash and its close-range bug are removed for this **Character**.
- **Q:** a basic ki blast that costs 0 ki.
- **Ctrl held:** the super menu, 4 slots.
  - **Ctrl+LMB:** energy wave, a fast beam that hits the first enemy and costs about a third of the ki bar.
  - **Ctrl+Space:** feet blast, a launch toward the aim, in the air or on the ground, costing less than the wave.
  - Two slots are empty.
- **Alt:** the ultimate menu, reserved; it does nothing in 007.

### 4.4 Ki
- Ki starts full; the bar sits under the health bar.
- **Refill:** holding C while standing still is the fastest; melee hits give ki; a passive refill over time is slower than melee.

### 4.5 Browser
- Fullscreen with the Keyboard Lock, so Ctrl+W and similar keys don't close the tab while playing. Letting a browser shortcut drive the game's controls is a recurring debt, so the game takes the keys instead. The Keyboard Lock works only in fullscreen, in Chrome and Edge.

### 4.6 Order (small specs, 2-3 behaviours each)
1. **007a-0 (the pilot):**
   - **Spirit Warrior** is the default, with the **Test Character** switch;
   - fullscreen plus the Keyboard Lock (Ctrl+W caught).
   - Known risk: the Keyboard Lock may not work in the tester's headless browser. Then that check becomes INCOMPLETE for the user's ruling.
2. **007a:** the **Character**'s moves, combo, knock-away, and the higher jump.
3. **007b:** ki blast, ki, supers (wave and feet blast), faster walk.
4. **The dash look** is its own small slice, built after 007a and 007b; it may move to after 007 if 007 gets too big. Earlier features got bloated by too much in one round.
