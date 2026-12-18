# 014: normal flight
Version 3 (2026-12-18): the looks of Flight change after the user played the build of version 2 (commit 1debded); **waits for the user's OK**. Through the hub, the user's words: "No it has a lot of problems, 1)The character is still and standing like he has no freedom, flying is supposed to be casual and he should have his regular idle animations when fly mode is on 2)When he flies at regular speed he is static and has no indication of moving like in my second picture 3)I hate the superman punch flight I prefer the xenoverse 2 fly pose its supposed to be casual". Behaviour 2, criterion 8, reading 2 and the pose rows of the numbers table change; nothing else does.
Version 2 (2026-12-18): approved by the user for building, through the hub: "Spec 14 is oked". Built after 013 was merged (PR #24, 0923905); versions 1 and 2 were kept in the builder's notes until then and are committed together.
Version 1 (2026-12-18): first version, a draft for the user's OK. The user's decisions came through the hub, in the user's words: flight now, before the camera update, "to have the camera update work with that as well"; "Feet kamehameha flies as I wanted"; "1: flight key (F)"; "free he will later have forms that actually drain but for now its free"; "Flight doesn't limit its abilities, melee being planned to be in air saves making it fit later"; "1. enemy update will be easier once I have experience in using flight and stronger abilities"; the ceiling is "a part of ... the map"; "2. in case the player wants to fly low he can"; the slow pose picture: "I like this one"; fast flight: "This is the animation for flying fast (pressing shift while flying)"; "X for fly down I also use it when playing xenoverse 2 and it feels good". The user's answers on U1-U4 are folded in (see "The user's answers"); the spec as a whole still waits for the user's OK.

## Why
**Spirit Warrior** can fly where he likes, slow and hovering or fast and flat, and still fight. The camera update and the air melee (part 6) are then built for a fighter who flies.

## Behaviour
1. **F starts and stops Flight.** **Spirit Warrior** stands on the **Stage** (or is in a jump) and presses F. He rises off the ground a little and hangs in the air: no gravity, no fall. W/A/S/D move him level, along the camera's facing, as on the ground. Space takes him up and X takes him down. With no key held he hovers in place. Only F ends **Flight**: he then falls and lands as from a jump. Touching the ground while flying keeps him flying, so he can skim low. **Flight** costs no ki. A high invisible wall, a **Stage** setting, stops him going higher.
2. **Flight looks casual.** Hovering in place, he plays his normal idle moves in the air: standing, then his fighting stance after a moment, as on the ground. Flying slow, he leans into the flight in a relaxed flying pose: knees a little bent, fists loosely in front of him. Holding Shift while flying makes him fly fast: he lies nearly flat, head up, one fist low in front of his chest and the other elbow bent back, legs together and trailing (the user's reference video), never a fist-forward dive. Letting go of Shift slows him back to slow **Flight**. Every change between these looks is a blend. On the ground Shift is still Dash.
3. **Flight does not limit him.** Everything he does on the ground he does in the air: the 5-blow combo, the knock-away, the ki blast, the wave, charging ki, the feet beam. A feet beam that ends while he is in **Flight** leaves him in **Flight**. The **Enemies** do what they do today. The builder reports what the **Brute** and the **Ninja** do while he is out of their reach.

## Acceptance criteria
1. F on the ground or in a jump starts **Flight**; F again ends it, and he falls as from a jump. Nothing else ends it but **Run over**, which brings him back on the ground, not flying.
2. In **Flight**, with no key held, his height stays the same (no fall) for at least 10 seconds.
3. In **Flight**, Space raises him and X lowers him; W/A/S/D move him level, as they move him on the ground. At the ground, X stops him there and he is still in **Flight**.
4. He cannot rise past the **Stage**'s ceiling height. The ceiling is new: today nothing limits his height (no jump or feet beam goes that high). It is one setting of the **Stage**, not of **Flight**.
5. (U2 A) He cannot leave the **Stage** by flying over its walls. The game already has this: since spec 007a reading 12 the walls are solid at any height, also above their drawn 20 m top. **Flight** keeps it, and the check is the same as for a high jump.
6. Holding Shift in **Flight** makes him clearly faster than slow **Flight** and than the feet beam's top speed; letting go slows him back. On the ground Shift is still Dash, as before.
7. **Flight** never changes his ki.
8. Hovering plays his idle moves, slow **Flight** the slow flying pose, fast **Flight** the casual fast pose, all as in behaviour 2, with fists closed. Each change between them is a blend, never a jump cut. The user OKs the looks from screenshots of the game before the verify round.
9. In **Flight** he can use every move behaviour 3 lists, and charging ki works while he hovers in place.
10. The **Brute** and the **Ninja** behave as on `main` (the old checks and the fight replay with no **Flight** give the same results). The builder's report says what each one does while he flies out of its reach.
11. (U3 A) The **Test Character** does not fly: F, X and Shift do for him what they do on `main`.
12. (U3 A) **Flight** is one piece a **Character** is given, not code written into **Spirit Warrior**: a **Character** flies when its setup says it can, with its own speeds. A test gives **Flight** to the **Test Character** in the test only, and he then flies by the same rules (criteria 1 to 7).

## Numbers
| What | Value | Whose |
|---|---|---|
| Flight key | F (press: start or stop) | User |
| Up / down in Flight | Space / X | User |
| Fast Flight | Shift, held (U1 A) | User |
| Ki cost of Flight | 0 | User |
| Slow Flight speed | 15 m/s (about his run) | Tuning |
| Fast Flight speed | 40 m/s (above the feet beam's top 30) | Tuning |
| Up and down speed | 10 m/s slow, 20 m/s fast | Tuning |
| Rise on take-off from the ground | 1 m | Tuning |
| Stage ceiling | 50 m above the ground | Tuning (the user's example) |
| Blend between two looks of Flight | 0.3 s | Tuning |
| Lean in slow Flight | about 37° forward | Tuning |
| Lean in fast Flight | about 80° forward (nearly flat) | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice (for example "clearly faster than running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
- **Reading 1:** "level" means W/A/S/D never change his height; only Space and X do.
- **Reading 2:** the fast look shows when he moves level (W/A/S/D) while Shift is held, the slow look when he moves level without Shift, and his idle moves otherwise. Space or X alone (straight up or down) also shows the idle moves (asked on the v3 question page).
- **Reading 3:** a hit that pushes him in **Flight** pushes him as today, then he hovers where the push ends. He stays in **Flight**.
- **Reading 4:** in **Flight**, Ctrl + Space still fires the feet beam (Space alone goes up). There is no Dash in **Flight**: Shift there means fast.
- **Reading 5:** the camera works as today. The camera update is a later feature.

## Out of scope
- New camera behaviour, air melee (part 6), forms that drain ki.
- Speed lines or trails behind fast **Flight**.
- Any change to what the **Enemies** do.
- A bigger **Stage**.

## The user's answers (2026-12-18, through the hub)
- **U1 A:** Shift is held for fast **Flight** ("1. A").
- **U2 A:** he stays on the **Stage**: "Right now the celling is an invisible wall yea it already works". The walls are already solid above their drawn top (criterion 5); the 50 m height ceiling is new (criterion 4).
- **U3 A:** "For now spirit warrior, but flight should be made in a way thats easily addable to other" (criteria 11 and 12).
- **U4 A:** F alone starts and stops **Flight**; Ctrl+F, and X on the ground, do nothing yet ("4. A").
