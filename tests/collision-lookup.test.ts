import RAPIER from "@dimforge/rapier3d-compat";
import { beforeAll, describe, expect, it } from "vitest";
import { initPhysics, syncCollisionLookup } from "../src/sim/world";

beforeAll(async () => {
  await initPhysics();
});

describe("syncCollisionLookup (it runs world.step())", () => {
  it("works on a world with no gravity and only kinematic or fixed bodies", () => {
    const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
    world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());
    world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    expect(() => syncCollisionLookup(world)).not.toThrow();
  });

  it("refuses a world with a dynamic body, which the extra step would move", () => {
    const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
    world.createRigidBody(RAPIER.RigidBodyDesc.dynamic());
    expect(() => syncCollisionLookup(world)).toThrow(/dynamic/);
  });

  it("refuses a world with gravity", () => {
    const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    expect(() => syncCollisionLookup(world)).toThrow(/gravity/);
  });
});
