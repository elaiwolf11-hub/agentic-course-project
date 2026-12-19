# 014: normal flight
Version 9 (2026-12-19): the user ruled the one open question of verify round 3, C3-S-INTO-THE-BRUTE (through the hub): reading 33 is new. It says how the build already works, so nothing else changes.
Version 8 (2026-12-19): the user ruled the tester's ten wording questions on version 7, V1 to V10 (through the hub): readings 23 to 32 are new. Each one says how the build already works, so nothing else changes.
Version 7 (2026-12-19): the user ruled B3, the other quick changes of pose (through the hub): reading 22 is new, and the row of the 8° limit points to it. Nothing else changes.
Version 6 (2026-12-19): the user ruled B1, where the 8° limit of criterion 13 counts (through the hub): reading 21 is new, and its row in the numbers table points to it. Nothing else changes.
Version 5 (2026-12-19): the user ruled W1 and W11, the two open wording questions on criterion 10 (through the hub): readings 19 and 20 are new. Nothing else changes; the approval of version 4 stands.
Version 4 (2026-12-19): the steering and the looks follow the flight draft the user played and called final ("Yes, final"). **Approved by the user for building (2026-12-19, through the hub): "Yes, all OK"**, which also rules readings 11 to 18; on the speeds: "For the speed for now use the ones in the draft it honestly felt good to fly there". The user's words that led to it: "I want the character to fly based on the direction of the camera to where I am looking"; "Theres no animation for flying up and flying lower"; "make it animated and alive flight rather than a stiff one"; for regular **Flight**, choosing between three looks in the game: "2 Easy". Changed: behaviours 1 and 2; criteria 1, 2, 3, 6 and 8; criterion 13 is new; readings 1, 2, 3 and 5 changed, 6 to 18 new; the Tuning numbers. Behaviour 3, criteria 4, 5, 7 and 9 to 12 and every User number stay. The game's name in the user's quotes is left out.
Version 3 (2026-12-18): the looks of Flight change after the user played the build of version 2 (commit 1debded); never OK'd, replaced by version 4. Through the hub, the user's words: "No it has a lot of problems, 1)The character is still and standing like he has no freedom, flying is supposed to be casual and he should have his regular idle animations when fly mode is on 2)When he flies at regular speed he is static and has no indication of moving like in my second picture 3)I hate the superman punch flight I prefer the [a game they like] fly pose its supposed to be casual". Behaviour 2, criterion 8, reading 2 and the pose rows of the numbers table change; nothing else does.
Version 2 (2026-12-18): approved by the user for building, through the hub: "Spec 14 is oked". Built after 013 was merged (PR #24, 0923905); versions 1 and 2 were kept in the builder's notes until then and are committed together.
Version 1 (2026-12-18): first version, a draft for the user's OK. The user's decisions came through the hub, in the user's words: flight now, before the camera update, "to have the camera update work with that as well"; "Feet [beam] flies as I wanted"; "1: flight key (F)"; "free he will later have forms that actually drain but for now its free"; "Flight doesn't limit its abilities, melee being planned to be in air saves making it fit later"; "1. enemy update will be easier once I have experience in using flight and stronger abilities"; the ceiling is "a part of ... the map"; "2. in case the player wants to fly low he can"; the slow pose picture: "I like this one"; fast flight: "This is the animation for flying fast (pressing shift while flying)"; "X for fly down I also use it when playing [a game they like] and it feels good". The user's answers on U1-U4 are folded in (see "The user's answers"); the spec as a whole still waits for the user's OK.

## Why
**Spirit Warrior** can fly where he looks, at ease or fast, and still fight. He looks alive in the air, never stiff. The camera update and the air melee (part 6) are then built for a fighter who flies.

## Behaviour
1. **F starts and stops Flight, and he flies where the camera looks.** **Spirit Warrior** stands on the **Stage** (or is in a jump) and presses F. He rises off the ground a little and hangs in the air: no gravity, no fall. W flies him where the camera looks, so looking up and holding W takes him up; S flies him the opposite way; A and D move him level to the sides. With the camera's normal view W flies level. Space takes him up and X takes him down. He gathers speed, swings round into a turn and glides to a stop. With no key held he hovers in place. Holding Shift makes him fly fast. Only F ends **Flight**: he then falls and lands as from a jump. Touching the ground while flying keeps him flying, so he can skim low. **Flight** costs no ki. A high invisible wall, a **Stage** setting, stops him going higher.
2. **Flight looks alive.** He is never a still picture: his limbs trail behind his body, swing and settle, and his body bobs and leans into turns.
   - **Hovering:** his normal idle moves, as on the ground, with a small bob.
   - **Regular Flight ("Easy"):** half upright, arms hanging loosely back, one knee drawn up and the other leg trailing. He lies slightly over to one side, into the turn when he turns, and now and then shifts to the other side.
   - **Fast Flight (Shift):** flat. His arms are thrown out for a moment as he sets off, then fists back by his hips, elbows out.
   - **Up and down:** steeply up or down with W or S he stretches out along his flight, climbing chest first or diving head first. With only Space he rises stretched, one knee raised; with only X he sinks, arms lifted by the air.
   - **Stopping:** he sits back against the air for a moment, then hovers.
3. **Flight does not limit him.** Everything he does on the ground he does in the air: the 5-blow combo, the knock-away, the ki blast, the wave, charging ki, the feet beam. A feet beam that ends while he is in **Flight** leaves him in **Flight**. The **Enemies** do what they do today. The builder reports what the **Brute** and the **Ninja** do while he is out of their reach.

## Acceptance criteria
1. F on the ground or in a jump starts **Flight**; F again ends it, and he falls as from a jump. From the ground he rises a little and hangs there; in a jump he slows to a stop in the air within a moment and hangs there. Nothing else ends it but **Run over**, which brings him back on the ground, not flying.
2. Once he has come to a stop in **Flight** with no key held, his place and height stay the same for at least 10 seconds. The drawn body may bob and drift a little around that place.
3. In **Flight**, Space raises him and X lowers him. W flies him where the camera looks and S the opposite way, up and down too; A and D move him level. With the camera's normal view W flies level. At the ground, X stops him there and he is still in **Flight**.
4. He cannot rise past the **Stage**'s ceiling height. The ceiling is new: today nothing limits his height (no jump or feet beam goes that high). It is one setting of the **Stage**, not of **Flight**.
5. (U2 A) He cannot leave the **Stage** by flying over its walls. The game already has this: since spec 007a reading 12 the walls are solid at any height, also above their drawn 20 m top. **Flight** keeps it, and the check is the same as for a high jump.
6. Holding Shift in **Flight** makes him clearly faster than regular **Flight** and, with W/A/S/D, than the feet beam's top speed. With only Space or only X he goes up or down clearly faster than without Shift. Letting go slows him back over a short moment. On the ground Shift is still Dash, as before.
7. **Flight** never changes his ki.
8. Each way of flying in behaviour 2 has its own look, seen in the game: hovering, regular, fast, steeply up, steeply down, only Space, only X, and stopping. His fists stay closed. Every change between them is smooth, never a jump cut. In regular **Flight** he never lies flat with his arms spread wide, never rolls all the way round by himself and never turns right over onto his side unless he is turning (the user turned these down; the small shift from side to side stays). The user OK'd these looks in the draft; the build keeps the draft's shapes and numbers.
9. In **Flight** he can use every move behaviour 3 lists, and charging ki works while he hovers in place.
10. The **Brute** and the **Ninja** behave as on `main` (the old checks and the fight replay with no **Flight** give the same results). The builder's report says what each one does while he flies out of its reach.
11. (U3 A) The **Test Character** does not fly: F, X and Shift do for him what they do on `main`.
12. (U3 A) **Flight** is one piece a **Character** is given, not code written into **Spirit Warrior**: a **Character** flies when its setup says it can, with its own speeds. A test gives **Flight** to the **Test Character** in the test only, and he then flies by the same rules (criteria 1 to 7).
13. His limbs never jump or bend the wrong way in **Flight**: over 30 seconds of each way of flying, no knee bends forward, no elbow bends backward, and no limb flips or spins from one picture to the next (the leg glitch the user saw in the draft).

## Numbers
| What | Value | Whose |
|---|---|---|
| Flight key | F (press: start or stop) | User |
| Up / down in Flight | Space / X | User |
| Fast Flight | Shift, held (U1 A) | User |
| Ki cost of Flight | 0 | User |
| Regular Flight speed | 15 m/s (about his run) | Tuning |
| Fast Flight speed | 40 m/s (above the feet beam's top 30) | Tuning |
| Space and X speed | 10 m/s regular, 20 m/s fast | Tuning |
| Time to full speed | 0.3 s regular, 0.4 s fast | Tuning |
| Time to a stop | 0.35 s regular, 0.5 s fast (about 10 m from full fast speed) | Tuning |
| Camera looking down before W dives | level up to about 21°, exactly along the camera from about 46° | Tuning |
| Rise on take-off from the ground | 1 m | Tuning |
| Stage ceiling | 50 m above the ground | Tuning (the user's example) |
| Lean in level regular Flight | about 56° forward | Tuning |
| Lying over to one side in regular Flight | about 9°, the other side after 5 s of straight flying | Tuning |
| Most lean into a turn | 48° regular, 78° fast | Tuning |
| Arms thrown out as fast Flight starts | about 0.8 s | Tuning |
| Most turn of a limb in one picture in steady flight (criterion 13, readings 21 and 22) | 8° at 60 pictures a second | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting value: check the behaviour a player would notice (for example "clearly faster than running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
- **Reading 1:** W and S follow the camera's line of sight, A and D alone never change his height. Looking up, he climbs at the camera's exact angle. Looking down, he flies level until the view is clearly below the normal one, so W never drives him into the ground by itself. S flies backwards along the same line: looking up, S takes him back and down.
- **Reading 2:** fast **Flight** is Shift held with any key that moves him, also only Space or only X. Shift alone is the hover.
- **Reading 3:** a hit that pushes him in **Flight** pushes him as today, then he slows to a stop and hovers there. He stays in **Flight**. The same goes for a feet beam that ends in **Flight**.
- **Reading 4:** in **Flight**, Ctrl + Space still fires the feet beam (Space alone goes up). There is no Dash in **Flight**: Shift there means fast.
- **Reading 5:** the camera itself works as today; **Flight** only reads where it looks. The camera update is a later feature.
- **Reading 6:** F in a jump does not stop him dead: he eases to a stop on the way he was going (about 2 m from a full jump, more from a long fall). If he meets the ground first, he skims it, still in **Flight**.
- **Reading 7:** Space or X together with W/A/S/D add up, but never past the speed he flies at.
- **Reading 8:** the bob, the drift and the leans are only how he is drawn. Where he is for hits, aim and the F3 line does not bob.
- **Reading 9:** the look follows how he really moves, not the keys: against a wall that stops him he goes back to hovering. Known limit, as in the draft: above the drawn walls the **Stage**'s edge stops him without his speed dropping, so there he keeps the flying look.
- **Reading 10:** these looks belong to **Spirit Warrior**'s model. The plain stick figure only leans forward, and the **Test Character** given **Flight** in a test is checked for how he moves, not how he looks.

Readings 11 to 18 answer the tester's wording questions on version 2 (the number in brackets); they are the builder's picks, ruled by the user's OK on this version (2026-12-19). W1 and W11 (both about criterion 10) are answered in readings 19 and 20.
- **Reading 11 (W2):** "clearly faster" is a difference a player notices at once, not a set margin.
- **Reading 12 (W3, W4):** the rise on take-off is about the table's 1 m, not a few centimetres. After F he falls with the same pull as from a jump.
- **Reading 13 (W8, W10):** F works at any moment: in the middle of a move, and in a jump both rising and falling.
- **Reading 14 (W9):** the ceiling stops every rise: **Flight**, a jump, the feet beam or a push.
- **Reading 15 (W7, W20):** a move in **Flight** also hits an **Enemy** in reach, as on the ground. Charging ki works while he hovers; moving ends it, as on the ground.
- **Reading 16 (W12, W15):** Shift in a jump without **Flight** stays the air dash. **Flight** neither spends nor gives ki; the slow ki gain he always has goes on.
- **Reading 17 (W6, W14):** "smooth" is what a player sees as smooth, not just a change over more than one picture. Both fists are closed in every look.
- **Reading 18 (W16):** each **Character** that flies has its own speed numbers in its setup.

The user ruled these four (2026-12-19, through the hub, picking the option in quotes):
- **Reading 19 (W1):** "Exactly the same": when nobody flies, the fight replay comes out identical to `main` in every step.
- **Reading 20 (W11):** "Only when not flying": the **Brute** and the **Ninja** must act as on `main` while he is not flying. What they do while he flies is only reported, never a fail; it is changed in the later **Enemy** update.
- **Reading 21 (B1):** "A: keep it quick". Setting off from the hover into a way of flying stays as quick as it is (about 0.2 s). The 8° limit of criterion 13 counts only once he is already flying: not while he sets off, and not for his fighting stance while he hovers. No knee forward, no elbow backward and no limb that flips or spins holds at every moment.
- **Reading 22 (B3):** "A: keep them quick". Stopping back into the hover, and passing from one way of flying to another (such as between only Space and only X, or into and out of only X or a steep dive), stay as quick as they are too. The 8° limit counts only while he flies steadily one way. What reading 21 says holds at every moment holds here too.

The user ruled the tester's wording questions on version 7 (2026-12-19, through the hub). V1, V5 and V7 after trying both versions of each in a demo; the other seven as one group, with "Yes, as it is now":
- **Reading 23 (V1):** "F doesn't activate mid feet beam for now": with Ctrl held F does nothing, so F does nothing while the feet beam fires. This is the one exception to reading 13, and it may change later.
- **Reading 24 (V2):** the turn of a limb in one picture is its turn against his own body. His whole body turning or leaning does not count.
- **Reading 25 (V3):** the 30 seconds of each way of flying may be added up over several stretches.
- **Reading 26 (V4):** criterion 13 also holds during blows and shots in the air: no joint bends the wrong way and no limb flips or spins. A straight limb is not bent the wrong way. The 8° limit still counts only in steady flight (readings 21 and 22).
- **Reading 27 (V5):** "Upright (keep)": Shift with only Space or only X keeps the upright look of only Space or only X, only faster.
- **Reading 28 (V6):** steeply up or down is when he climbs or dives more than he goes forward, over about 45°. A shallower climb or dive may look like regular **Flight** or a mix of the two.
- **Reading 29 (V7):** "Keep": flying level with A, D or S he turns to face the way he goes, in the regular look, or with Shift the fast look.
- **Reading 30 (V8):** the ceiling stops his head, not his feet, at the **Stage**'s ceiling height.
- **Reading 31 (V9):** "identical to `main`" is about what happens in the fight. A new line in the F3 panel or a new key hint on the screen is allowed.
- **Reading 32 (V10):** the test that gives **Flight** to the **Test Character** shows that he flies; the rules need checking only where they could differ for him.

**The user's ruling of 2026-12-19 on verify round 3:**
- **Reading 33 (criterion 3, C3-S-INTO-THE-BRUTE):** asked what should happen when he flies straight back (S) into a **Brute** right behind him, the user chose "A": the **Brute** stops him. So S held straight into a **Brute** may move him 0 m, also when that **Brute** hangs still in its jump. That the **Brute** hangs there is not part of 014; it waits for the later update of the **Enemies**.

## Out of scope
- New camera behaviour, air melee (part 6), forms that drain ki.
- Speed lines, trails or an aura; hair and cloth that move; open hands.
- Any change to what the **Enemies** do.
- A bigger **Stage**.

## The user's answers (2026-12-18, through the hub)
- **U1 A:** Shift is held for fast **Flight** ("1. A").
- **U2 A:** he stays on the **Stage**: "Right now the celling is an invisible wall yea it already works". The walls are already solid above their drawn top (criterion 5); the 50 m height ceiling is new (criterion 4).
- **U3 A:** "For now spirit warrior, but flight should be made in a way thats easily addable to other" (criteria 11 and 12).
- **U4 A:** F alone starts and stops **Flight**; Ctrl+F, and X on the ground, do nothing yet ("4. A").
