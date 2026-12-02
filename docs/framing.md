# Framing

Status: approved by the user on 2026-12-02.
Terms in **bold** are defined in [GLOSSARY.md](../GLOSSARY.md). Decisions live in [docs/adr/](adr/).

## Problem statement

Browser games rarely give the player the feel of a 3D action roguelike, where you roam an open area, grow your fighter and pick your own risk. This project builds a third-person 3D browser roguelike in the spirit of Risk of Rain 2, with growth inspired by shonen anime. Each **Character** grows in two ways. The **Run Tree** gives power during one **Run**. The **Mastery Tree** keeps the **Techniques** the player has **Mastered** across **Runs**. The twist is the **Summon**: at any time the player can add **Enemies** of their own choice to the **Stage**. More danger means more **Run Points**, so the player sets their own pace of risk and growth.

## Definition of done (MVP)

The MVP is done when every check below passes. Each check is a test in the repo or an explicit manual check recorded in `docs/`.

1. The game opens in a desktop browser from the README's run command, with no install step for the player.
2. The player can pick one of **2 Characters** before a **Run**.
3. The **Character** moves freely in one 3D **Stage** with a third-person camera, and cannot leave its edges.
4. **Enemies** attack the **Character**. When its health reaches zero, the **Run** ends and the game returns to **Character** select.
5. Defeating an **Enemy** gives **Run Points**. The player can spend them on that **Character**'s **Run Tree**.
6. The player can **Summon** chosen **Enemies** into the **Stage**, both before and after the **Boss** is beaten. **Summoned** **Enemies** give **Run Points** when defeated.
7. Activating the **Exit** brings the **Boss**. Beating the **Boss** marks the **Stage** as cleared. The player can keep playing or leave, which ends the **Run**.
8. A **Technique** gained in the **Run Tree** is lost at the end of the **Run**, unless it was **Mastered** by using it enough times.
9. A **Mastered** **Technique** shows in the **Mastery Tree**, and is still there after the browser is reloaded.
10. The repo has passing automated tests and a README that explains how to run the game and the tests.

Goal, not a gate: movement should feel smooth. Spec 001 will propose a measurable check (for example, a frame-rate target) for approval.

Left for the specs to decide: the mastery threshold, the size of each tree, the number of **Enemy** types and the **Run Points** per kill.

## Out of scope

- Multiplayer of any kind.
- More than 2 **Characters** or more than 1 **Stage**.
- Mobile or touch controls.
- Accounts, servers or cloud saves. Saving is local to the browser.
- An item or loot system (the core of Risk of Rain 2). Growth comes only from the two trees.
- Names, art, characters or story taken from existing anime or from Risk of Rain. All **Characters** are original and borrow only the feel of their growth.

## Decisions made after approval

- **Game engine / 3D library** (was the open decision): Three.js for drawing and Rapier for physics, with game logic in TypeScript tested by Vitest. See [ADR 0002](adr/0002-threejs-and-rapier.md).
