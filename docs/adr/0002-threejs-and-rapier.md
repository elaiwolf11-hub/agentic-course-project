# Three.js for drawing, Rapier for physics

The game uses Three.js only to draw, and Rapier (`@dimforge/rapier3d-compat`) for physics and the **Character**'s movement and collisions. Game logic is plain TypeScript tested with Vitest in Node. We picked this because every spec asks for checks that can really fail, and here the real game simulation runs in tests with no browser and no graphics stub. The cost is writing the game loop, input and camera by hand. Research: [docs/research/001-engine-choice.md](../research/001-engine-choice.md).

## Considered Options

- **Babylon.js + Havok**: a full engine with physics, camera and debug tools built in, and a close second. Rejected because tests would run through its NullEngine, and it is unverified whether Havok runs there in Node.
- **PlayCanvas**: built around a cloud editor, with a reported Node testing bug since v2.20.0.
