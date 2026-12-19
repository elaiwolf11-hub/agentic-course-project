import { describe, expect, it } from "vitest";
import { longestWayPast } from "../src/sim/slideWay";

const against = (x: number, y: number, z: number, room = 0) => ({ normal: { x, y, z }, room });

function expectWay(way: { x: number; y: number; z: number }, x: number, y: number, z: number): void {
  expect(way.x).toBeCloseTo(x, 6);
  expect(way.y).toBeCloseTo(y, 6);
  expect(way.z).toBeCloseTo(z, 6);
}

describe("the way past the bodies against him", () => {
  it("is the whole move when nothing touches him, or when he moves away", () => {
    expectWay(longestWayPast({ x: 1, y: 2, z: 3 }, []), 1, 2, 3);
    expectWay(longestWayPast({ x: 1, y: 0, z: 0 }, [against(1, 0, 0)]), 1, 0, 0);
  });

  it("runs along one body", () => {
    expectWay(longestWayPast({ x: -1, y: 0, z: 2 }, [against(1, 0, 0)]), 0, 0, 2);
  });

  it("runs along the line where two slanted bodies meet", () => {
    const slanted = against(-0.72, 0, 0.694);
    expectWay(longestWayPast({ x: 0.5, y: 1, z: -0.7 }, [against(1, 0, 0), slanted]), 0, 1, 0);
  });

  it("is nothing in a closed corner", () => {
    expectWay(longestWayPast({ x: -1, y: -1, z: -1 }, [against(1, 0, 0), against(0, 1, 0), against(0, 0, 1)]), 0, 0, 0);
  });

  it("goes on where two bodies narrow, as long as there is room", () => {
    const narrowing = { x: -0.0159, y: 0, z: -0.99987 };
    const desired = { x: 0.1, y: 0, z: 0 };
    expectWay(longestWayPast(desired, [against(0, 0, 1), { normal: narrowing, room: 0.009 }]), 0.1, 0, 0);
    expectWay(longestWayPast(desired, [against(0, 0, 1), { normal: narrowing, room: 0.001 }]), 0, 0, 0);
  });

  it("uses that room only for a shallow glide, not to head into the body", () => {
    expectWay(longestWayPast({ x: -0.004, y: 0, z: 0.1 }, [against(1, 0, 0, 0.009)]), -0.004, 0, 0.1);
    expectWay(longestWayPast({ x: -0.008, y: 0, z: 0.006 }, [against(1, 0, 0, 0.009)]), 0, 0, 0.006);
  });
});
