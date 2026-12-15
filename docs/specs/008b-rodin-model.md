# 008b: Spirit Warrior's Rodin model, static, behind a switch
**Draft note (2026-12-14): [008d](008d-skeleton-idle-run.md) version 7 makes the model the default and replaces reading 4, W15 and criterion 4 here, once the user approves it.**
**Version 7 (2026-12-13): the user ruled on V8 and V18 ("A, להשאיר ככה", leave it like that); no behaviour changes.** **Version 6 (2026-12-13): the tester's second wording file is settled, see "Wording readings, second file". V2 and V3 made the build better: the loading sign is there from the moment the page opens until the game's first picture.** **Version 5 (2026-12-13): the message and the button are in English (the user, see reading 8); nothing else changed since version 4.** **Version 4 (2026-12-13): a failed load no longer falls back to the stickman; a loading sign, retries, a time limit without progress, and a "try again" screen.** The user changed the LOAD answer on the wording page to B (through the hub): "אין כזה דבר במשחק האמיתי ששחקן בוחר דמות ומקבל סטיקמן, זה כמו לשחק טאקן ולקבל מקל במקום, היחידי שמותר לו להיות סטיקמן זה הדמות הישנה לבדיקות" (in the real game a player never picks a character and gets a stickman, like playing Tekken and getting a stick; only the old test character may be a stickman). The hub then proposed the four points of reading 8, and the user accepted them with two changes: "בהודעה פשוט תרשום: "המשחק לא נטען" ואז כפתור של נסה שוב שאמרת ואת ה20 שניות תעשה משהו שאני יכול לשנות בקלות אחר כך בהמשך הפיתוח" (in the message simply write "המשחק לא נטען", then the try again button; and make the 20 seconds something I can easily change later). Changed: behaviour 3, criterion 6, the numbers, reading 8, W6, W7, W9. Without `?model=rodin`, **Spirit Warrior** stays the stickman until part 7, as planned.
Version 3: the user's rulings on the tester's wording items, 2026-12-13 (through the hub: "Take all 5 picks", the builder's pick on every card of the wording page); no behaviour changes. See "Wording rulings". The part numbers now follow the 7-part split: 1 figure interface ([008a](008a-figure-interface.md)), 2 this static model, 3 Toon + Outline shader, 4 skeleton with idle and walk, 5 flight, 6 punch and wind-up, 7 the rest and the model becomes the default; then the camera.
Version 2 (2026-12-11): renamed from 008a. The user added a figure-interface part first ([008a](008a-figure-interface.md), through the hub: "Yes, add it"), so this is now part 2. The user makes the model file. The crouch is dropped from behaviour 1 and criterion 3: **Spirit Warrior** has no crouch pose today, so there is nothing to keep. The model is the second figure behind the 008a interface (reading 5). Approved by the user on 2026-12-11 (the 008 plan page: "008b SPEC. A: spec 008b v2 OK.").
Version 1 (2026-12-11): first version, as 008a, part 1 of 5.

Builds on [008a](008a-figure-interface.md) (the figure interface), [007a-0](007a-0-spirit-warrior.md) (**Spirit Warrior**) and [004](004-combat-brute.md) items 9 and 21 (the stickman, built so a real model can replace it). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
**Spirit Warrior** should look like a real fighter, not a stickman. This part puts one real 3D model, made in Rodin, into the game, so the user sees its size, look and limits before the camera update is planned around it. It plugs into the figure interface from 008a. The model has no bones yet, so it stays behind a switch and the stickman stays the default.

## Behaviour
1. **The switch shows the model.** The player opens the game with `?model=rodin` in the address. **Spirit Warrior** is drawn as the Rodin model instead of the stickman: as tall as the stickman, feet on the ground where the stickman's feet are, facing the way the stickman faces, and casting a shadow. The model turns with him, and it tilts and squashes as the whole figure does today: lying along the flight while the feet beam flies him, and squashed when pinned under the **Brute**. It holds one still pose: arms and legs do not swing, punch or reach.
2. **Without the switch, nothing changes.** The player opens the game as before: **Spirit Warrior** is the stickman with every pose (walk, superman flight, punch, wind-up, flinch, pressed). The **Test Character**, the **Brute** and the **Ninja** look as before, with or without the switch.
3. **The model changes only the look.** With the switch on, the game plays exactly as without it: the same hit box, fist reach, beam start points, damage, speeds and **Enemy** behaviour. 
4. **The game waits for its fighter.** With the switch on, the player sees a loading sign until the model is ready, then the game starts. If loading fails, the game tries again by itself, up to 3 times. If every try fails, the player sees "The game didn't load" and a button "Try again" that starts the loading over. The game never starts without the model, and **Spirit Warrior** is never the stickman instead.

## Acceptance criteria
1. With `?model=rodin`, **Spirit Warrior** is the Rodin model, not the stickman: no stickman part shows.
2. With `?model=rodin`, the model's top and bottom match the stickman's to within 5 cm (the bottom on the ground when he stands), and its face points the way the stickman's visor points, while walking in each direction and after turning the camera.
3. With `?model=rodin`, the model casts a ground shadow, turns with **Spirit Warrior**, lies along the flight while the feet beam flies him, and squashes when pinned under the **Brute**.
4. Without the switch, every old check passes, and **Spirit Warrior** looks as in 007d.
5. With `?model=rodin`, the same inputs give the same hits, damage and positions as without it (a punch at a **Brute** in reach still lands; the feet beam still starts at his feet).
6. With `?model=rodin`, a loading sign shows while the model loads, and it is gone when the game starts.
7. With `?model=rodin` and a load that fails once and then works, the game starts with the model and the player never sees the message.
8. With `?model=rodin` and the model file missing, the game tries 4 times in all, then shows "The game didn't load" and the button "Try again". The game has not started, and no stickman of **Spirit Warrior** was ever shown. When the file is back, the button leads to the game with the model.
9. With `?model=rodin` and a download that stops moving, the try counts as failed after about 20 s. A slow download that keeps moving is never cut off.

## Numbers
| What | Value | Whose |
|---|---|---|
| Model height | the stickman's full height, 1.8 m | User (the split: "same size as the stickman") |
| Model facing | the stickman's facing (its visor side, -z in the figure) | User (the split: "same facing") |
| Height match tolerance | 5 cm | Tuning |
| Tries by itself after the first one fails | up to 3 | User (accepted 2026-12-13) |
| Text of the message and the button | "The game didn't load", "Try again" | Language: User (English for now). Exact words: the hub's wording, Tuning |
| Time without progress that fails a try | 20 s, one named setting in one place (`noProgressSeconds` in `src/render/modelLoad.ts`) | Tuning (the user wants to change it later) |
| Waits before the 3 retries | 2, 4 and 8 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

## Readings (settled now, so the checks and the build agree)
1. **"Same size"** is height: the model is scaled so its height equals the stickman's 1.8 m and its feet sit where the stickman's feet are. Its width and depth follow the model's own proportions.
2. **"Same facing"** is the front of the model's face and chest, pointing where the stickman's white visor points.
3. **The still pose is expected.** Arms and legs do not move in this part, so a punch, a wind-up, the superman arms or a flinch show no limb motion with the switch on. That is not a fail; parts 4-7 add them. Whole-body moves (turning, the flight tilt and the pinned squash) do show.
4. **The switch** is the address option `model=rodin`, read once when the page loads, like `character=` (007a-0) and `debug=1` (007a-4). Any other value, or none, is the stickman. With `character=test`, the **Test Character** stays the stickman even with `model=rodin`.
5. **Only the look changes.** The model is a second figure behind the 008a figure interface: it gets the same body centre, heading, lean and move as the stickman, and turns the centre into its own origin (its feet). It keeps the stickman's hand point, so launches do not move. With the switch on, the stickman is not drawn.
6. **The model file** is one `.glb` committed in the repo (under `public/models/`), so the public game and the tester load the same file.
7. **The user makes the model** (the hub forwards the `.glb`). Before it arrives, the build is tested with a small stand-in model. The tester verifies only after the real model is committed.
8. **Loading and failing** (version 4):
   - **Loading sign:** it shows from the start of the load until the model is ready, also during the waits between tries.
   - **A failed try** is any failure in W7, or no progress for 20 s. Progress is any part of the model or of its texture decoder arriving. The time limit starts over with every bit of progress and with every try.
   - **After the last try:** the sign makes way for the message and the button, and the game writes one line to the browser console. For the failed tries before that, the game's own code writes nothing; the browser and three.js may add their own lines on every try (W9).
   - **The button** loads the page again, so the address keeps its options.
   - **The language:** English, like the rest of the game (the user, 2026-12-13, replacing the Hebrew text: "ההודעה תיהיה בשפה שהשחקן בוחר, בינתיים המשחק באנגלית אז באנגלית"). The player choosing a language is a later idea, not part of 008b. All loading text sits in `index.html`, in one place, so it is easy to translate then.

## Wording rulings (the user, 2026-12-13: as the builder read them, except the failed load, changed the same day in version 4)
Each one is what the build already does, except the loading rules of version 4.
- **W1, the 5 cm:** a starting value, not a hard limit. What counts is that a player sees no difference in size.
- **W2, top and bottom while walking:** the size match holds for the standing figure. While he walks, the model's feet stay at ground level and only the facing must match; they do not follow the stickman's swinging feet.
- **W3, the model's height:** 1.8 m from the lowest to the highest point of the whole model, hair included.
- **W4, "lies along the flight":** at every moment the model tilts exactly as the stickman does: the same angle, starting and ending on the same step.
- **W5, "squashes":** by the same amount as the stickman, with the feet staying on the ground.
- **W6, while the file is loading:** the game does not start until the file has loaded. Version 4 replaces "no time limit": a try without progress for about 20 s has failed (reading 8).
- **W7, "cannot load":** any failure: the file is missing, the connection breaks, or the file arrives damaged, cut short or empty. A model that arrives without its colours counts as a failed load too. None of them brings the stickman back; each one fails the try (reading 8, version 4).
- **W8, "like `character=`":** the 007a-0 rulings W3 and W4 hold here too: the option counts anywhere in the address, an encoded value is decoded, and when it appears twice the first one decides.
- **W9, "one warning":** when every try has failed, the game itself has written exactly one new line (a warning or an error). Lines from the browser, three.js's own error line, and warnings that show without the switch do not count.
- **W10, "no stickman part shows":** no part of **Spirit Warrior's** own stickman, in the picture or in his shadow. The **Brute** and the **Ninja** stay stickmen.
- **W11, the ground shadow:** in the model's own shape, moving and tilting with it.
- **W12, facing after turning the camera:** the model does what the stickman does: it keeps its heading until **Spirit Warrior** moves or attacks.
- **W13, where launches leave from:** the stickman's hand point, even where that looks off the model's hand.
- **W14, whole-body moves:** turning, the flight tilt and the pinned squash are the full list.
- **W15, "nothing changes" without the switch:** the model file is not downloaded either.
- **W16, "looks as in 007d":** with the allowance of 008a reading 1: a pose may start or end one game step earlier or later.
- **W17, "one `.glb`":** the repo holds exactly one model file.

## Wording readings, second file (the builder, 2026-12-13)
The tester's items V1 to V11, V18 and V19 about the loading rules. Settled by the builder, because the spec or the user's words already answer them, or the build does what both readings ask. V8 and V18 are the user's ruling.
- **V1, "a loading sign":** a sign with words ("Loading…").
- **V2, "gone when the game starts":** the sign and the game follow each other directly, with no empty page between them.
- **V3, "from the start of the load":** from the moment the page opens.
- **V4, "no stickman was ever shown":** it is never drawn at all, not even behind the sign or the message.
- **V5, "4 tries in all":** every try loads everything again, the model file too.
- **V7, "one line":** only warnings and errors count.
- **V8, the 20 s once everything has arrived, and V18, a damaged texture decoder:** the user's ruling (2026-12-13): "A, להשאיר ככה" (leave it like that). The 20 s also cover unpacking: they run until the model is ready. A damaged decoder may fail the try late, when the 20 s are over, so the message can take about 1.5 minutes in all.
- **V9, "arriving":** the server's answer counts as progress too.
- **V10, the words of the message:** these words are a starting value; English words with the same meaning are fine.
- **V11, the Test Character with the switch:** the game starts at once: no sign, no download, and a missing model file does not matter (reading 4, W15).
- **V19, whose lines count:** the decoder comes with three.js, so its lines do not count either.

## Out of scope
- Bones, idle, walk, flight, punch and every other pose (parts 4-7).
- The model as the default (part 7).
- The Toon + Outline look (part 3).
- Move effects, the **Brute**, the **Ninja** and the camera.
- Any change to the hit box, fist, beam start points or game logic.
