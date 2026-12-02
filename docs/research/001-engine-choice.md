# Research summary: 3D engine for the browser

Done by a separate research agent on 2026-12-02. This is a summary of its answer. The decision is recorded in [ADR 0002](../adr/0002-threejs-and-rapier.md).

## Question

Which 3D engine or library fits a third-person browser roguelike with fast movement, jump, dash, collisions and many **Enemies**, where the game logic must be testable without a browser?

## Options compared

| | Three.js + Rapier | Babylon.js + Havok | PlayCanvas |
|---|---|---|---|
| Tests without a browser | Rapier and the game code run in plain Node with Vitest. Three.js only draws, so tests never need it. | Official NullEngine for Node ([docs](https://doc.babylonjs.com/setup/support/serverSide/)) | Official NullGraphicsDevice for Node ([docs](https://developer.playcanvas.com/user-manual/engine/running-in-node/)). One reported bug: it fails with a mock canvas since v2.20.0 ([playcanvas/engine#8999](https://github.com/playcanvas/engine/issues/8999)) |
| Moving and colliding the player | Built-in character controller handles walls, slopes, stairs and ground snapping ([Rapier docs](https://rapier.rs/docs/user_guides/javascript/character_controller/)). There is also an official Three.js example ([demo](https://threejs.org/examples/physics_rapier_character_controller.html)) | Built-in PhysicsCharacterController on Havok ([docs](https://doc.babylonjs.com/features/featuresDeepDive/physics/characterController/)) | Physics through ammo.js (not checked) |
| Many **Enemies** | InstancedMesh | Thin instances | Batching |
| What you get | Rendering only. Game loop, input and camera are built by hand | A full engine: physics, camera, GUI, inspector | Engine plus a cloud editor, which is its main workflow |

## Recommendation

Three.js + Rapier, with Babylon.js as a close second.

- Movement, jump, dash, collisions and **Enemy** behaviour live in plain TypeScript on top of Rapier. Three.js only draws the result.
- So Vitest runs the real game simulation: no graphics stub, no browser, nothing to keep in sync with a renderer.
- Cost: the game loop, input and camera are written by hand, about a day of work.
- Babylon.js is the better pick when physics, camera and debug tools out of the box matter more, and testing through NullEngine is acceptable.

## Confidence

- Confirmed in vendor docs: Node/headless support for all three, and Rapier's character controller.
- Not verified: whether Babylon's Havok runs inside NullEngine in Node, and the PlayCanvas physics backend.
