# 008c: Toon + Outline look for the Rodin model
Version 1 (2026-12-13): first version, part 3 of the 7-part split. Not approved yet.

Builds on [008b](008b-rodin-model.md) (the model behind `?model=rodin`). Framing: [docs/framing.md](../framing.md). Terms in **bold** are in [GLOSSARY.md](../../GLOSSARY.md). The user placed this part "Right after 008b" and picked the Toon + Outline style earlier, in a side-by-side test of five styles.

## Why
**Spirit Warrior's** model should look drawn, like a fighter from an anime game, not like a soft plastic figure. The player gets flat steps of light and shadow and a dark line around him.

## Behaviour
1. **Flat steps of light.** The player opens the game with `?model=rodin`. **Spirit Warrior's** model shows three clear steps of brightness (lit, middle, shadow) with hard edges between them, instead of a soft fade. The lit side is the one that faces the sun. When he turns, the steps move over his body, because the sun stays where it is.
2. **A dark line around him.** A thin black line follows the edge of his whole body, also where an arm or the hair stands out in front of him. It is as thick on the screen when he is close to the camera as when he is far away. It goes with him everywhere: turning, lying along the flight, and squashed under the **Brute**.
3. **Only the look of the model changes.** Without the switch, the game looks and plays as before. With it, the **Brute**, the **Ninja**, the **Stage**, the move effects and the panels look as in 008b, and the game plays exactly the same.

## Acceptance criteria
1. With `?model=rodin`, the model shows three steps of brightness with hard edges, and the side that faces the sun is the brightest.
2. With `?model=rodin`, a black line surrounds the model from every side, with no gap a player would notice at the normal camera distance.
3. The line is as thick on the screen with the model close to the camera as with the model far away.
4. While he turns, flies with the feet beam and lies pinned under the **Brute**, the line and the steps stay on the model, and no line stays behind.
5. With `?model=rodin`, the **Brute**, the **Ninja**, the **Stage**, the move effects and the panels look as in 008b: no line and no steps on them.
6. Without the switch, every old check passes and nothing looks different. With `character=test`, the **Test Character** has no line and no steps, with or without the switch.
7. With `?model=rodin`, the same inputs give the same hits, damage and positions as in 008b, and the loading rules of 008b hold.

## Numbers
| What | Value | Whose |
|---|---|---|
| Steps of brightness | 3: shadow, middle, lit | Tuning (the preset the user picked in the style test) |
| Brightness of the steps, of 255 | 90, 175, 255 | Tuning |
| Line thickness | 0.004 of half the picture's height, about 2 pixels on a 1080-pixel-high screen | Tuning |
| Line colour | black | Tuning |

Reading: **User** numbers are checked exactly. **Tuning** numbers are only a starting
value: check the behaviour a player would notice (for example "clearly faster than
running"), never a band around the number.

All four sit together in one named place in the code, so every later fighter gets the same look and the user can change it easily.

## Readings (settled now, so the checks and the build agree)
1. **The steps are the sun's light only.** The sky's even light is added on top, so the shadow side is darker but never black.
2. **The model's own colours stay:** skin, hair, clothes and belt keep the colours of the model file, with the details painted in them. The steps and the line come on top. On black hair and black clothes the steps and the line are hard to see. That is expected, not a fail.
3. **Brighter or darker than 008b is expected,** because the light is worked out in another way.
4. **The line is hidden like the body is:** behind a box or an **Enemy**, the player does not see it.
5. **Lines inside the body** show only where one part stands in front of another with a gap in depth (an arm in front of the chest, hair in front of the face). Folds in the clothes get no line of their own.
6. **The line is not part of his size.** The size match of 008b (criterion 2) is measured on the body, without the line. The ground shadow is the body's too.
7. **Far away** the line takes up more of a small figure, so he looks darker. That is expected.
8. **Shadows of other things do not fall on the model,** as in 008b.
9. **Frame rate:** the builder measures it with and without the look and reports it. It is not a tester check, because the tester's browser draws without a graphics card.

## Out of scope
- The look on the **Brute**, the **Ninja**, the **Stage** and the **Test Character**.
- A bright rim of light around him, coloured lines, and a menu to change the look.
- Changes to the model file, bones and poses (parts 4-7), and the model as the default (part 7).
- Move effects and the camera.
