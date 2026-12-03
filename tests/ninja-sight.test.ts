/** Spec 006 items 6 to 8: "in shadow" and "seen", as plain logic on the real Stage. */
import { beforeAll, describe, expect, it } from "vitest";
import { PILLARS, SUN_DIRECTION } from "../src/sim/config";
import { inPicture, inShadow, isSeen, type CameraView } from "../src/sim/sight";
import { createSimulation, type Simulation } from "../src/sim/simulation";

let sim: Simulation;
beforeAll(async () => {
  sim = await createSimulation();
});
const free = (from: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, max: number): number =>
  sim.freeDistance(from, d, max);

const PILLAR = PILLARS[0];
/** A point at head height (1.75 m) right behind the Pillar on the side away from the sun. */
function behindPillar(height = 1.75): { x: number; y: number; z: number } {
  const flat = Math.hypot(SUN_DIRECTION.x, SUN_DIRECTION.z);
  const back = 2; // metres from the Pillar's centre, away from the sun
  return { x: PILLAR.x - (SUN_DIRECTION.x / flat) * back, y: height, z: PILLAR.z - (SUN_DIRECTION.z / flat) * back };
}

describe("in shadow (spec 006 item 6)", () => {
  it("is true right behind a Pillar, away from the sun", () => {
    expect(inShadow(behindPillar(), free)).toBe(true);
  });

  it("is false on open sunny ground and on the sun side of a Pillar", () => {
    expect(inShadow({ x: 0, y: 1.75, z: 5 }, free)).toBe(false);
    const flat = Math.hypot(SUN_DIRECTION.x, SUN_DIRECTION.z);
    expect(inShadow({ x: PILLAR.x + (SUN_DIRECTION.x / flat) * 2, y: 1.75, z: PILLAR.z + (SUN_DIRECTION.z / flat) * 2 }, free)).toBe(false);
  });

  it("ignores bodies: the Character casts no shadow for this check", () => {
    const p = sim.state.position;
    const under = { x: p.x - SUN_DIRECTION.x * 3, y: p.y - SUN_DIRECTION.y * 3, z: p.z - SUN_DIRECTION.z * 3 };
    expect(inShadow({ ...under, y: Math.max(0.2, under.y) }, free)).toBe(false);
  });
});

const VIEW: CameraView = { origin: { x: 0, y: 3, z: 6 }, forward: { x: 0, y: 0, z: -1 }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };

describe("in the picture", () => {
  it("is true straight ahead and false behind the camera or far off to the side", () => {
    expect(inPicture({ x: 0, y: 3, z: -10 }, VIEW)).toBe(true);
    expect(inPicture({ x: 0, y: 3, z: 10 }, VIEW)).toBe(false);
    expect(inPicture({ x: 30, y: 3, z: 0 }, VIEW)).toBe(false);
  });

  it("uses the screen shape: wider than tall", () => {
    // 45 degrees off to the side: inside a 16:9 picture (half width about 51 degrees), outside a square one.
    const side = { x: 10, y: 3, z: -4 };
    expect(inPicture(side, VIEW)).toBe(true);
    expect(inPicture(side, { ...VIEW, aspect: 1 })).toBe(false);
  });
});

describe("seen (spec 006 item 7)", () => {
  it("needs the picture, a clear line and sun", () => {
    const open = { x: 3, y: 1, z: -3 };
    expect(isSeen(open, VIEW, free)).toBe(true);
    expect(isSeen(open, { ...VIEW, forward: { x: 0, y: 0, z: 1 } }, free)).toBe(false);
  });

  it("is false with a box between the camera and it", () => {
    // The first box stands at (0, -12), 6 m square and 3 m tall; a point behind it at 1 m high is hidden.
    expect(isSeen({ x: 0, y: 1, z: -18 }, VIEW, free)).toBe(false);
  });

  it("is false in shadow, even in the picture with a clear line", () => {
    const spot = behindPillar();
    const view: CameraView = { ...VIEW, origin: { x: spot.x - 6, y: 2, z: spot.z }, forward: { x: 1, y: 0, z: 0 } };
    expect(inPicture(spot, view)).toBe(true);
    expect(isSeen(spot, view, free)).toBe(false);
  });
});
