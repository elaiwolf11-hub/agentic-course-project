# 015a: the four-hit combo
Version 9 (2026-12-23): the user's ruling on the four checks the blind tester could not decide: they pass, "for now let it pass its not real issues" (reading 20). Nothing else changes.
Version 8 (2026-12-22): the user took the builder's pick on the tester's five new wording questions: "Take the picks" (criterion 2, readings 5, 7 and 18). They say what the game already does.
Version 7 (2026-12-22): **Dash and jump work at once in the middle of a strike,** as F does. The user: "You can dash mid combo as well as activate fly [...] you can jump mid combo", and, asked whether that holds before a strike has landed too: "Yes, at once" (behaviour 3, criteria 9, 11 and 16, reading 7).
Version 6 (2026-12-22): the user's rulings on the tester's wording questions: "you can continue your combo if you get hit unless you get stunned" (reading 12), and "picks for the rest for now", the builder's pick on the others (criteria 5 and 12, readings 1, 9, 10, 15, 18 and 19). They say what the game already does.
Version 5 (2026-12-22): **right click is the kick.** The user: "Right click is chosing to do the kick earlier", and, asked whether that also holds with no combo going: "Always the kick". The knock-away and its stronger form are gone (behaviour 4, criteria 6, 8 and 15, readings 5, 6, 16 and 18, the numbers).
Version 4 (2026-12-22): the user ruled that F in the middle of a strike starts **Flight** at once (reading 7). Nothing else changes.
Version 3 (2026-12-22): **approved by the user for building**: "Yes, take them", the builder's pick on every open card of the spec page. That rules readings 1 and 5 as written; nothing else changes.
Version 2 (2026-12-22): the user ruled that a full combo defeats a **Ninja** (behaviour 2, criterion 14 and reading 17).
Version 1 (2026-12-22): first version. It follows the draft the user played and shaped (log Runs 297 to 310). Part 6 of the model split. The combo in **Flight** is [015b](015b-combo-in-flight.md), built after this one.

Builds on [007a](007a-spirit-warrior-moves.md) and [007a-2](007a-2-hit-stun.md); the section "What this replaces" says which of their lines no longer hold.
Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md).

## Why
**Spirit Warrior** hits without moving his arms today. Now the player sees each strike and feels it land. Punching costs something: he stops for each strike, "so people don't just mesh punch button" (the user).

## Behaviour
1. **Four strikes that flow into each other.** **Spirit Warrior** stands at arm's length from a **Brute** and the player clicks the left button four times. Each click is the next strike of one set combo:
   - **Strike 1, the swing:** he ducks low, springs up and swings his left fist round to the head.
   - **Strike 2, the liver punch:** his left arm drops back and swings in under the guard, to the side of the body.
   - **Strike 3, the spinning elbow:** he spins to his right and hits with the right elbow. His feet stay down while his body turns past them, so his legs end up wound.
   - **Strike 4, the kick:** the same spin goes on. His weight goes onto the left foot (the switch), the right knee comes up and across, and the foot drives out in a high side kick while he leans away.

   The swing and the liver punch are quick; the elbow and the kick are slower, so the player sees the spin.
2. **The kick ends the combo.** It is the hardest strike and sends the **Enemy** flying. A **Ninja** that takes the full combo is defeated: he is an assassin that was caught. The next left click starts again at the swing.
3. **A strike holds him until it lands.** The **Enemy** is hurt when the fist, elbow or foot lands, not at the click. On the ground his feet stay planted until then; after that the player can run off at once. A jump, a **Dash** and F are the ways out before that: they work the moment they are pressed, and the combo goes on. The feet beam breaks off the combo: he goes straight into the beam, and nothing of the combo comes after it.
4. **Right click is the kick, now.** The player need not go through the whole combo: a right click throws the kick at once, whether **Spirit Warrior** stands in his guard, is in the middle of a punch, or has only hit air. It is the same kick as the 4th click: it holds him until it lands, hits as hard, throws as far and ends the combo. There is a short wait before the next right click works.

## Acceptance criteria
1. Four left clicks at a **Brute** or **Ninja** in reach throw the swing, the liver punch, the spinning elbow and the kick, in this order, each with its own motion on the model as behaviour 1 describes.
2. The elbow, the switch and the kick are one spin to his right when the 4th click comes before he is back in his guard: he never turns back to the left between the elbow and the kick. The same holds for a right click in the middle of the elbow.
3. The **Enemy** loses HP at the moment the strike lands on the screen, clearly after the click. The first strike lands clearly sooner than half a second after the click.
4. With quick clicks, the time from the liver punch to the elbow and from the elbow to the kick is clearly longer than from the swing to the liver punch.
5. The first three strikes take the same HP; the kick takes more. Each of the first three stuns the **Enemy** (`stunned: yes`), with no gap until the kick lands when the clicks are quick.
6. The kick throws the **Enemy** far across open ground, about as far after a right click as after the 4th left click. `knocked: yes` shows while it flies. This is checked on a **Brute**, or on another **Enemy** that survives the kick (reading 17).
7. F3 `combo:` counts `1` to `4`. The click after the kick shows `combo: 1`. After a pause in clicking it reads `combo: 0`, and the next click is the swing.
8. A right click throws the kick, with the kick's own motion, damage and throw: with no combo going, and in the middle of each of the first three strikes. `combo: 4` shows at once, no other strike comes after it, and the next left click is the swing.
9. On the ground, from the click until the strike lands, W, A, S and D do not move him, apart from a small step into the strike. From then on they work again, also before his arms are back, unless a remembered click has already started the next strike.
10. Ctrl + Space in the middle of any of the four strikes starts the feet beam with the same look as a feet beam without a combo. `combo: 0` shows, no further strike comes out, and the next click after the beam is the swing.
11. No strike makes a joint bend the wrong way, a limb flip, or a hand or foot pass through his own body in plain sight. On the ground his standing foot does not slide while a strike lands, unless he is in a **Dash**.
12. With `?character=test` nothing changes: not the fight, and nothing on the screen, the F3 panel and the key hints included.
13. The order, the timing and the hits of the combo are plain logic with automated tests that run without a browser.
14. All four strikes of one combo landing on a **Ninja** at full HP defeat it, with the kick and not before.
15. Right clicks one after another do not throw one kick after another without a pause: a right click too soon after the last one that worked does nothing.
16. Space or Shift pressed before a strike has landed, in any of the four strikes, makes him jump or **Dash** at once. That strike still lands, where he is by then, and the next left click is the next strike of the combo.

## Numbers
| What | Value | Whose |
|---|---|---|
| Strikes in the combo | 4 | User |
| Swing: click to landing | 0.28 s | Tuning |
| Liver punch: start to landing | 0.13 s | Tuning |
| Spinning elbow: start to landing | 0.31 s | Tuning |
| Kick: start to landing | 0.26 s | Tuning |
| Four quick clicks: landings after the first click | 0.28, 0.46, 0.85 and 1.18 s | Tuning |
| Earliest next strike, after a strike starts | 0.33, 0.20, 0.39 and 0.56 s | Tuning |
| Back in his guard, after a strike starts | 0.45, 0.38, 0.81 and 0.66 s | Tuning |
| Pause that ends the combo | 0.5 s after he is back in his guard | Tuning |
| A full combo on a **Ninja** at full HP | defeats it | User |
| Damage of strikes 1 to 3 | 14 each | Tuning |
| Damage of the kick | 24 | Tuning |
| Throw of the kick | about 12 m | Tuning |
| Stun of strikes 1 to 3 | 0.9 s from the landing | Tuning |
| Reach and cone | as the punch today (1.5 m, 60 degrees each side) | Tuning |
| Wait from one right click that kicks to the next | 1 s | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

The user chose the speeds by feel in the draft: the punches at 2 times the speed of the clips they follow, the elbow and the kick at 1.6 times.

## Readings (settled now, so the checks and the build agree)
1. **Early clicks are remembered** up to the end of the combo: four fast clicks give all four strikes, one after the other. Clicks beyond the kick are dropped: also a click while the kick plays, until the next strike could start (0.56 s after the kick starts). From then on a click is the swing of a new combo. (Ruled by the user, 2026-12-22. Replaces 007a reading 2.)
2. **A strike that hits nobody** still counts and still holds him until it would have landed (as 007a reading 1).
3. **A late 4th click,** when he is already back in his guard: the kick comes from his guard, without the elbow's spin before it. Criterion 2 does not count then.
4. **`combo: N`** changes when a strike starts, not when it lands. After the kick it reads `4` until the next click or the pause.
5. **Right click in the middle of a strike** starts the kick at once: a strike that has not landed yet is dropped, and so are remembered clicks. A left and a right click at the same moment give the kick alone. Out of the elbow the kick goes on in the same spin to his right (criterion 2; ruled by the user, 2026-12-22).
6. **When a right click does nothing:** during its wait, and while he is in a kick already, until the next strike could start. The combo then goes on as if it had not been made, and it is not remembered. The 4th left click's kick does not start the wait.
7. **Keys pressed while a strike holds him:** jump, **Dash** and F are not held back, and the combo goes on. (Ruled by the user, 2026-12-22: "Take off at once" for F, the same as 014 reading 13; "Yes, at once" for jump and **Dash**.) They need a press: Space or Shift that is still down from before does nothing. A move key that is still held works as soon as the strike has landed.
   - **The direction:** a move key that is down when Space or Shift is pressed counts, also when it was held since before the click. A **Dash** goes that way; with no move key down it goes the way the camera faces, whatever way his body is turned in the strike. In a jump the move keys steer him from the first moment, as in any jump. (Ruled by the user, 2026-12-22.)
   - **A Dash in the middle of the combo runs to its end,** also when the next strike starts meanwhile, be it a left click's or a right click's (ruled by the user, 2026-12-22). If the strike has still not landed then, it holds him again.
   - **With no Dash charge left,** Shift does nothing and the strike goes on holding him.
   - **A click in a Dash that was under way before the combo** still stops him for the swing.
8. **The step into a strike** is shorter than half a metre and does not carry him past the **Enemy**.
9. **In a jump** he is not held: he goes on through the air while he strikes. If he touches down before that strike lands, the rest of it holds him as on the ground. In **Flight**, until 015b, he is not held either, and the strikes go level as today.
10. **Q and the energy wave** in the middle of a combo fire as today, and the combo goes on. So does a Ctrl + Space with too little ki for the feet beam: no beam, and the combo goes on. When the beam does fire (criterion 10), it has its usual look at once, from the press.
11. **C in the middle of a combo:** no ki is charged until he is back in his guard. In the draft it charged while he was striking.
12. **Hit by an Enemy** in the middle of a strike, he is hurt or thrown as today; the strike he is in still lands, and the combo goes on. Only what takes all control from him ends it: pinned (the one stun an **Enemy** has for him today), or **Run over**.
13. **Every strike hits every Enemy in reach** (as 007a reading 3), and gives ki when it hits (as 007b).
14. **Where the strikes go:** the way the camera faces, as today. He turns to that way for each strike.
15. **The strikes show on the model** only. With `?model=stickman` the plain figure keeps its two punch poses and its push, shown as each strike lands; order, timing and hits are the same, and F3 `move:` reads the four strike names there too.
16. **F3 `move:`** (with `?debug=1`) reads `swing`, `liver`, `elbow` or `kick` from the start of the strike until he is back in his guard, with 0 to 100 percent. That holds for the right click's kick too. `push` is left for the energy wave.
17. **A full combo defeats a Ninja** (ruled by the user, 2026-12-22): "A full combo should take out ninja he is an assassin that was caught". It holds for a **Ninja** at full HP (60) when all four strikes land (66), so the kick defeats it and it is not thrown. If a number changes later, this rule stays.
18. **Right click elsewhere:** Ctrl + right click is the same kick. In the air and in **Flight** it kicks too, level, the way the camera faces. While C charges ki it does nothing, as before; C held in the middle of a strike charges nothing yet (reading 11), so a right click kicks then (ruled by the user, 2026-12-22); while the feet beam fires it does nothing, as a left click. Pinned, it does nothing.
19. **Criterion 11 in detail:** a foot that turns on its heel or ball without leaving its place does not slide. A very fast swing is not a flip; a limb that ends up the wrong way round is.
20. **Four looks that pass for now** (ruled by the user, 2026-12-23, on the tester's first full round): "for now let it pass its not real issues and I want to focus on more urgent stuff". They pass as they are at 39111b2, and the user may come back to them:
   - how far his body turns past his feet as the elbow lands (behaviour 1);
   - how much the swing and the liver punch differ at the moment they land (criterion 1);
   - how his feet move around the landing of strikes 1 to 3 (criterion 11);
   - the plain figure's two punch poses and its push (reading 15).

## What this replaces
- **007a:** the chain of 5 blows and its times and damage (behaviour 1, criteria 1 and 2, readings 2 and 6, W2, W12), and the knock-away with its finisher (behaviour 2, criteria 3 and 5, readings 6 and 9, W3, W6): a right click is the kick. The rest of 007a holds, also the flight of a thrown **Enemy** (`knocked`).
- **007b readings 2 and 6, 007c reading 9, 014 behaviour 3:** where they say knock-away for a right click, it is the kick.
- **011 reading 7:** the knock-away and the finisher leave the list of moves.
- **007a-2:** blow 5 and its small push (behaviour 2, criteria 3 and 5, readings 5, 6, 9, 12, 13, 14 and 26), and the 0.5 s stun. The stun itself holds, now for strikes 1 to 3.
- **008a:** `punch-left` and `punch-right` for **Spirit Warrior** on the model (reading 8 and W11).
- **008d reading 5:** the punch now has limbs of its own.
- **014 behaviour 3:** "the 5-blow combo" is this combo.
- **Automated tests** that count 5 blows, their times or their damage, or that expect the knock-away, are changed to this spec, and to nothing else. Each one is named in the log.

## Out of scope
- **Flight:** the dash and the aim assist (015b).
- A motion of its own for the ki blast and the energy wave.
- How **Enemies** show a hit (part 7), new sounds, and new hit effects.
- The draft's speed switch on T and its sign.
