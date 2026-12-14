# 008c: Soft light and a thin outline for the Rodin model
Version 7 (2026-12-14): the user's ruling on verify 2, F2: an **Enemy's** walking swing may differ from 008b. It replaces the 0.1 mm limit of version 6 (see "Verify rulings"). No behaviour changed.
Version 6 (2026-12-14): the user's ruling on verify 1, F1 and I1 (see "Verify rulings"). No behaviour changed.
Version 5 (2026-12-13): wording only. The tester's last two items are settled (T14 and T15).
Version 4 (2026-12-13): wording only. The tester's 13 items are settled (T1 to T13), and one known issue is added. No behaviour changed.
Version 3 (2026-12-13): **approved by the user, with one addition: the look is one shared piece (reading 1).** Also corrected: how thick the line is on a wide screen.
Version 2 (2026-12-13): soft light instead of three hard steps, and a line half as thick, after the user played a trial.
Version 1 (2026-12-13): first version, part 3 of the 7-part split. Never approved.

Builds on [008b](008b-rodin-model.md) (the model behind `?model=rodin`). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md). The user placed this part "Right after 008b" and picked the Toon + Outline style earlier, in a side-by-side test of five styles. On the real model the hard steps broke into patches, so the user compared variants in a trial and chose (2026-12-13): "For now lets stick with soft and thin line, fixing that issue is a time sink and will probably be doable with newer technology".

## Why
**Spirit Warrior's** model should stand out from the **Stage** like a drawn fighter. The player gets a thin dark line around him and a soft, clean light with no patches on his face and arms.

## Behaviour
1. **Soft light.** The player opens the game with `?model=rodin`. **Spirit Warrior's** model goes softly from light to shadow, with no hard edge between them. The lit side is the one that faces the sun. When he turns, the light moves over his body, because the sun stays where it is.
2. **A thin dark line around him.** A thin black line follows the edge of his whole body, also where an arm or the hair stands out in front of him. It is as thick on the screen when he is close to the camera as when he is far away. At the normal camera distance his hair, face and boots stay clear to see. The line goes with him everywhere: turning, lying along the flight, and squashed under the **Brute**.
3. **Only his look changes.** Without the switch, the game looks and plays as before. With it, the **Brute**, the **Ninja**, the shurikens, the **Stage**, the move effects and the panels look as in 008b, also those that appear later in the fight, and the game plays exactly the same.

## Acceptance criteria
1. With `?model=rodin`, the model goes softly from light to shadow, with no hard edge of light on his skin, and the side that faces the sun is the brightest.
2. With `?model=rodin`, a black line surrounds the model from every side, with no gap a player would notice at the normal camera distance (see reading 5 for the picture size).
3. The line is as thick on the screen with the model close to the camera as with the model far away.
4. At the normal camera distance the line does not cover his face, hair or boots.
5. While he turns, flies with the feet beam and lies pinned under the **Brute**, the line and the light stay on the model, and no line stays behind.
6. With `?model=rodin`, the **Brute**, the **Ninja**, the shurikens, the **Stage**, the move effects and the panels look as in 008b, with no line on them. This also holds for an **Enemy** or a shuriken that appears after the model has loaded, and for an **Enemy** that comes back after it was erased or beaten.
7. Without the switch, every old check passes and nothing looks different. With `character=test`, the **Test Character** has no line and no new light, with or without the switch.
8. With `?model=rodin`, the same inputs give the same hits, damage and positions as in 008b, and the loading rules of 008b hold.
9. The model file is the one of 008b, byte for byte.

## Numbers
| What | Value | Whose |
|---|---|---|
| Light on the model, of 255 | from 90 in full shadow to 255 in full sun, with a smooth fade between them | Tuning (from the variant the user picked) |
| Line thickness | 0.002 of half the picture: about 1 pixel on his upper and lower edges and 2 pixels on his sides, on a 1920 x 1080 screen | Tuning (from the variant the user picked) |
| Line colour | black | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

The light fade and the line's thickness and colour sit together in one named place in the code, so hard steps can be tried again on a cleaner model. That is all that is prepared for it: no menu, no second look.

## Readings (settled now, so the checks and the build agree)
1. **Who gets the look (the user's ruling, 2026-12-13):** "Build the look as one shared piece that any character model can turn on, but turn it on only for Spirit Warrior now." So a character model turns the look on for itself, and nothing gets it by itself. Only **Spirit Warrior's** model turns it on now. There are no settings per character. How the code is built is the builder's side; the tester checks what the player sees (criteria 6 and 7).
2. **The light fade is the sun's light only.** The sky's even light is added on top, so the shadow side is darker but never black.
3. **The model's own colours stay:** skin, hair, clothes and belt keep the colours of the model file, with the details painted in them. An edge that is painted in the picture on the model is not an edge of light. On black hair and black clothes the light and the line are hard to see. That is expected, not a fail.
4. **Brighter or darker than 008b is expected,** because the light is worked out in another way.
5. **The line is checked on a picture at least 1080 pixels high.** On a smaller picture it is thinner than one pixel and may look broken. That is expected.
6. **The line is hidden like the body is:** behind a box or an **Enemy**, the player does not see it.
7. **Lines inside the body** show only where one part stands in front of another with a gap in depth (an arm in front of the chest, hair in front of the face). Folds in the clothes get no line of their own.
8. **The line is not part of his size.** The size match of 008b (criterion 2) is measured on the body, without the line. The ground shadow is the body's too.
9. **Far away** the line takes up more of a small figure, so he looks darker. That is expected.
10. **Shadows of other things do not fall on the model,** as in 008b.
11. **Frame rate:** not measured yet. The builder measures it with and without the look on a real graphics card and tells the user before the PR. It is not a tester check, because the tester's browser draws without a graphics card.

## Wording readings (the builder, 2026-12-13)
The tester's items T1 to T15. Settled by the builder, because the spec, an earlier ruling or the variant the user picked already answers them.
- **T1, "the brightest side":** compared on the same painted colour. The same patch of skin is brighter when it faces the sun.
- **T2, where there is no hard edge:** on his whole body, clothes and boots too.
- **T3, where his body bends sharply** (under the chin, between two fingers): a sudden change there comes from his shape and is fine.
- **T4, his own shadow:** it does not fall on him either, as in 008b.
- **T5, where he touches something:** the line may be missing there, because the ground or the wall hides it (reading 6).
- **T6, a gap beside black hair or clothes:** it does not count if the player sees no gap, because black on black shows none (reading 3).
- **T7, "the normal camera distance":** every distance the camera takes in the open, also while the player looks up or down.
- **T8, "far away":** as far as the game's camera goes today.
- **T9, lines inside the body:** the line must show where an arm or the hair clearly stands out in front of him. Where the gap in depth is tiny, such as the jaw just in front of the neck, it may be thin or missing.
- **T10, the stray line and the marks at his mouth:** excused only close up. At the normal camera distance criterion 4 decides: his face stays clear to see. A dark dot of a pixel or two does not cover it.
- **T11, while he moves fast:** on every picture the line is at his edge. It never trails him.
- **T12, squashed under the Brute:** the line keeps its thickness on the screen.
- **T13, "nothing looks different" without the switch:** with the allowance of 008a reading 1: a pose may start or end one game step earlier or later.
- **T14, how the player looks for a gap:** also on a still picture at its real size, not enlarged. A break that can be seen there counts. A place where the line is only thinner or fainter is not a gap.
- **T15, "look as in 008b":** compared at the same moment of the fight, every point of the picture away from him and his line is the same as in 008b. That includes his ground shadow. One exception: see "Verify rulings".

## Verify rulings (the user, 2026-12-14)
- **The walking swing (F1 and I1 of report 1, F2 of report 2):** the user's words: "allow it", to the option "arms and legs may be at any point of their swing. Hits, damage and positions must stay the same, and enemies still get no line or new light. No game code changes." This replaces the limit of 0.1 mm the user accepted first, which came from numbers that did not cover the **Ninja**.
- **Criterion 6 and T15:** an **Enemy's** arms and legs may be at another point of their walking swing than in 008b, and the points of the picture that this changes are not a fail, however many. Everything else about an **Enemy** stays as in 008b: where it stands, its size, its colours, its light and its shadow (apart from the swing), with no line.
- **Criterion 8 and "plays exactly the same" (behaviour 3):** the same hits, damage, positions and states as the game shows them (reading A of I1), not how a limb stands.
- **Where it comes from:** an **Enemy's** swing follows the distance walked since the page opened, and a new **Enemy** does not start it again. The look uses a few more random numbers while the game loads, so the first **Enemies** walk another way. Two games of 008b differ from each other in the same way.

## Known issues (not a fail)
- **Small flat patches with a faint edge of light round his eyes and nose,** seen close up. They come from the model's uneven surface and are in the variant the user picked. At the normal camera distance criterion 1 decides.
- **A thin stray line over his eye and small marks at the corner of his mouth,** seen close up. The cause is probably the model's surface; not proven.
- **Red specks on the trousers and the belt's edge at the normal camera distance.** They come from the small versions of the model's picture and are already in 008b. No change to the picture or the model without the user's OK.

## Out of scope
- The look on the **Brute**, the **Ninja**, the shurikens, the **Stage** and the **Test Character**.
- Hard steps of light, and the trial's special light for the face: not needed with soft light.
- Cleaning or changing the model file, for now.
- A bright rim of light around him, coloured lines, and a menu to change the look.
- A line that bends with a model's bones: part 4, when the model gets them.
- Bones and poses (parts 4-7), and the model as the default (part 7).
- Move effects and the camera.
