/** Spec 008d: the model files the game ships, checked as files: the body, and the moves that any body on these bones plays. */
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import MOVES from "../public/models/spirit-warrior-moves.glb?inline";
import SPIRIT_WARRIOR_BODY from "../public/models/spirit-warrior.glb?inline";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import SECOND_BODY from "./fixtures/second-body.glb?inline";
import { bodyOf, readModel } from "./modelFiles";

const BODIES = { "Spirit Warrior": SPIRIT_WARRIOR_BODY, "the second test body": SECOND_BODY };
const FRAME = 1 / 60;
const HALF = STICKMAN_FIGURE.height / 2;
const NONE = { name: "none", progress: null } as const;

interface Standing {
  readonly figure: ModelFigure;
  readonly body: THREE.SkinnedMesh;
  /** Plays `seconds` at `speed` and calls `look` on every sixth picture. */
  readonly play: (seconds: number, speed: number, look?: () => void) => void;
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
    play: (seconds, speed, look) => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        place();
        figure.show(NONE, speed, FRAME, true);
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
});

describe("spec 008d: the two files", () => {
  it("keep the body and the moves apart (reading 7)", async () => {
    const [body, moves] = await Promise.all([readModel(BODIES["Spirit Warrior"]), readModel(MOVES)]);
    expect(body.animations).toEqual([]);
    expect(moves.animations.map((c) => c.name)).toEqual(["stand", "run"]);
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
