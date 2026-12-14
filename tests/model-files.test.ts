/** Spec 008d: the model files the game ships, checked as files: the body, and the moves that any body on these bones plays. */
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import MOVES from "../public/models/spirit-warrior-moves.glb?inline";
import SPIRIT_WARRIOR_BODY from "../public/models/spirit-warrior.glb?inline";
import { ON_GROUND, type JumpState } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import SECOND_BODY from "./fixtures/second-body.glb?inline";
import { bodyOf, readModel } from "./modelFiles";

const BODIES = { "Spirit Warrior": SPIRIT_WARRIOR_BODY, "the second test body": SECOND_BODY };
const FRAME = 1 / 60;
const HALF = STICKMAN_FIGURE.height / 2;
const IN_AIR: JumpState = { grounded: false, climb: 0, jumps: 0, airJumps: 0 };

interface Standing {
  readonly figure: ModelFigure;
  readonly body: THREE.SkinnedMesh;
  /** Plays `seconds` at `speed` and calls `look` on every sixth picture. */
  readonly play: (seconds: number, speed: number, look?: () => void, jump?: JumpState, name?: CharacterMoveName) => void;
  readonly boneAt: (name: string) => THREE.Vector3;
  readonly pointsAt: (points: readonly number[]) => THREE.Vector3[];
}

/** He stands on the ground (y = 0) at the middle of the Stage. */
async function standing(file: string): Promise<Standing> {
  const [{ scene }, { animations }] = await Promise.all([readModel(file), readModel(MOVES)]);
  const body = bodyOf(scene);
  const figure = new ModelFigure(withMoves(scene, animations), STICKMAN_FIGURE);
  const place = (): void => figure.place({ x: 0, y: HALF, z: 0 }, 0, 0);
  place();
  figure.root.updateMatrixWorld(true);
  return {
    figure,
    body,
    play: (seconds, speed, look, jump = ON_GROUND, name = "none") => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        place();
        figure.show({ name, progress: null }, speed, FRAME, jump);
        if (!look || i % 6 !== 0) continue;
        figure.root.updateMatrixWorld(true);
        look();
      }
    },
    boneAt: (name) => figure.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3()),
    pointsAt: (points) => points.map((i) => body.localToWorld(body.getVertexPosition(i, new THREE.Vector3()))),
  };
}

function everyPoint({ body }: Standing, every = 5): number[] {
  return Array.from({ length: Math.floor(body.geometry.getAttribute("position").count / every) }, (_, i) => i * every);
}

describe.each(Object.entries(BODIES))("spec 008d: %s on the shared moves", (_name, file) => {
  let he: Standing;
  beforeAll(async () => {
    he = await standing(file);
  });

  it("is 1.8 m tall in the pose of his file (criterion 9)", async () => {
    const { scene } = await readModel(file);
    const figure = new ModelFigure(scene, STICKMAN_FIGURE);
    figure.place({ x: 0, y: HALF, z: 0 }, 0, 0);
    figure.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(figure.root, true);
    expect(box.min.y).toBeCloseTo(0, 3);
    expect(box.max.y).toBeCloseTo(STICKMAN_FIGURE.height, 3);
  });

  it("stands with his feet on the ground and in one place, and breathes (criterion 1)", () => {
    const points = everyPoint(he);
    const feet = new THREE.Box3();
    const chest = new THREE.Box3();
    he.play(8, 0, () => {
      const lowest = Math.min(...he.pointsAt(points).map((p) => p.y));
      expect(Math.abs(lowest)).toBeLessThan(0.02);
      feet.expandByPoint(he.boneAt("LeftFoot"));
      chest.expandByPoint(he.boneAt("LeftHand"));
    });
    expect(feet.getSize(new THREE.Vector3()).length()).toBeLessThan(0.01);
    expect(chest.getSize(new THREE.Vector3()).length()).toBeGreaterThan(0.002);
  });

  it("runs with legs that swing in turn and touch the ground (criteria 2 and 9)", () => {
    he.play(0.5, SPIRIT_WARRIOR.kit.runSpeed);
    const points = everyPoint(he);
    const lead: number[] = [];
    const lowest: number[] = [];
    he.play(1.5, SPIRIT_WARRIOR.kit.runSpeed, () => {
      lead.push(he.boneAt("LeftFoot").z - he.boneAt("RightFoot").z);
      lowest.push(Math.min(...he.pointsAt(points).map((p) => p.y)));
    });
    expect(Math.max(...lead)).toBeGreaterThan(0.4);
    expect(Math.min(...lead)).toBeLessThan(-0.4);
    expect(Math.abs(Math.min(...lowest))).toBeLessThan(0.03);
    expect(Math.max(...lowest)).toBeLessThan(0.2); // in a sprint both feet leave the ground for a moment
  });

  it.each([0, SPIRIT_WARRIOR.kit.runSpeed])("at %s m/s his body stays over its spot (criterion 6)", (speed) => {
    he.play(0.5, speed);
    he.play(9, speed, () => expect(he.boneAt("Hips").setY(0).length()).toBeLessThan(0.15));
  });

  it.each([0, SPIRIT_WARRIOR.kit.runSpeed])("at %s m/s his fists stay closed (criterion 7)", (speed) => {
    he.play(0.5, speed);
    he.play(2, speed, () => {
      for (const side of ["Left", "Right"]) {
        expect(he.boneAt(`${side}MiddleDistal`).distanceTo(he.boneAt(`${side}MiddleProximal`))).toBeLessThan(0.045);
      }
    });
  });

  /** How many degrees the way from one bone to the next leans out to his side (he faces -z). In the standing move his left thigh leans 19. */
  const asideOf = (from: string, to: string): number => {
    const way = he.boneAt(to).sub(he.boneAt(from)).normalize();
    return Math.abs(THREE.MathUtils.radToDeg(Math.asin(way.x)));
  };
  const pose = (jump: Partial<JumpState>, name: CharacterMoveName = "none"): void => he.play(1, 0, () => undefined, { ...IN_AIR, ...jump }, name);

  it.each([20, -20])("in the air at %s m/s one knee is raised and points ahead, the other one with the next jump (criteria 14 and 16)", (climb) => {
    const raised = [1, 2].map((jumps) => {
      he.play(1, 0);
      pose({ climb, jumps });
      const left = he.boneAt("LeftLowerLeg").y - he.boneAt("RightLowerLeg").y;
      expect(Math.abs(left)).toBeGreaterThan(0.05);
      const side = left > 0 ? "Left" : "Right";
      for (const [from, to] of [["UpperLeg", "LowerLeg"], ["LowerLeg", "Foot"], ["Foot", "Toes"]]) expect(asideOf(`${side}${from}`, `${side}${to}`)).toBeLessThan(12);
      expect(he.boneAt(`${side}LowerLeg`).z).toBeLessThan(he.boneAt(`${side}UpperLeg`).z - 0.2);
      return side;
    });
    expect(new Set(raised).size).toBe(2);
  });

  it("flies with straight legs together and both arms alike, in the middle (criterion 15)", () => {
    he.play(1, 0);
    pose({ climb: 20 }, "superman");
    const [left, right] = ["Left", "Right"].map((side) => ["UpperLeg", "LowerLeg", "Foot", "ToesEnd", "UpperArm", "LowerArm", "Hand"].map((part) => he.boneAt(`${side}${part}`)));
    const mirrored = right!.map((p) => new THREE.Vector3(-p.x, p.y, p.z));
    left!.forEach((p, i) => expect(p.distanceTo(mirrored[i]!)).toBeLessThan(0.025));
    expect(he.boneAt("LeftToesEnd").distanceTo(he.boneAt("RightToesEnd"))).toBeLessThan(0.15);
    for (const [hip, knee, foot] of [left!, right!]) expect(knee!.clone().sub(hip!).angleTo(foot!.clone().sub(knee!))).toBeLessThan(0.2);
    const start = he.figure.feetBeamStart()!;
    expect(Math.abs(start.x)).toBeLessThan(0.02);
    expect(Math.abs(start.z)).toBeLessThan(0.15);
  });

  it.each(["rise", "fall", "flip", "fly"])("keeps his fists closed in the %s (criterion 7)", (what) => {
    he.play(1, 0);
    const closed = (): void => {
      for (const side of ["Left", "Right"]) expect(he.boneAt(`${side}MiddleDistal`).distanceTo(he.boneAt(`${side}MiddleProximal`))).toBeLessThan(0.045);
    };
    const jump = { ...IN_AIR, climb: what === "fall" ? -20 : 20, jumps: 9, airJumps: what === "flip" ? 9 : 0 };
    he.play(0.6, 0, closed, jump, what === "fly" ? "superman" : "none");
  });
});

describe("spec 008d: the two files", () => {
  it("keep the body and the moves apart (reading 7)", async () => {
    const [body, moves] = await Promise.all([readModel(BODIES["Spirit Warrior"]), readModel(MOVES)]);
    expect(body.animations).toEqual([]);
    expect(moves.animations.map((c) => c.name)).toEqual(["stand", "run", "rise-left", "rise-right", "fall-left", "fall-right", "tuck", "fly"]);
    expect(moves.scene.getObjectByProperty("isMesh", true)).toBeUndefined();
  });

  it("every move ends exactly as it starts, so it starts over without a jerk (criterion 4)", async () => {
    const { animations } = await readModel(MOVES);
    for (const { tracks } of animations) {
      for (const { name, values, times } of tracks) {
        const size = values.length / times.length;
        const apart = Array.from({ length: size }, (_, k) => Math.abs(values[k]! - values[values.length - size + k]!));
        expect(Math.max(...apart), name).toBeLessThan(0.005);
      }
    }
  });

  it("his chin keeps its distance to his nose while he runs (criterion 13)", async () => {
    const he = await standing(BODIES["Spirit Warrior"]);
    const points = everyPoint(he, 1);
    const rest = he.pointsAt(points);
    const jaw = he.boneAt("JawEnd");
    const face = points.filter((i) => Math.abs(rest[i]!.x - jaw.x) < 0.03 && rest[i]!.z < jaw.z);
    const furthestOut = (list: number[]): number => list.reduce((a, b) => (rest[b]!.z < rest[a]!.z ? b : a));
    const chin = furthestOut(face.filter((i) => Math.abs(rest[i]!.y - jaw.y) < 0.01));
    const nose = furthestOut(face.filter((i) => rest[i]!.y > jaw.y + 0.08 && rest[i]!.y < jaw.y + 0.14));
    const gaps: number[] = [];
    he.play(0.5, SPIRIT_WARRIOR.kit.runSpeed);
    he.play(1.5, SPIRIT_WARRIOR.kit.runSpeed, () => {
      const [a, b] = he.pointsAt([chin, nose]);
      gaps.push(a!.distanceTo(b!));
    });
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.004);
  });
});
