/** Spec 008d: the model files the game ships, checked as files: the body, and the moves that any body on these bones plays. */
import * as THREE from "three";
import { beforeEach, describe, expect, it } from "vitest";
import MOVES from "../public/models/spirit-warrior-moves.glb?inline";
import SPIRIT_WARRIOR_BODY from "../public/models/spirit-warrior.glb?inline";
import { ON_GROUND, type BodyState } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import SECOND_BODY from "./fixtures/second-body.glb?inline";
import { bodyOf, readModel } from "./modelFiles";

const BODIES = { "Spirit Warrior": SPIRIT_WARRIOR_BODY, "the second test body": SECOND_BODY };
const FRAME = 1 / 60;
const HALF = STICKMAN_FIGURE.height / 2;
/** Seconds that he certainly stands in his first pose, and after which he is certainly all in his fighting stance (criterion 19). */
const FIRST_POSE = 2;
const IN_STANCE = 4;
const STANCE_SECONDS = 11;
const IN_AIR: BodyState = { ...ON_GROUND, grounded: false };
/** Spirit Warrior's toes hang on the toe bone with 0.75 to 0.94 of their weight on average; a stiff foot has 0. */
const MOSTLY_ON_TOES = 0.5;

interface Standing {
  readonly figure: ModelFigure;
  readonly body: THREE.SkinnedMesh;
  /** Plays `seconds` at `speed` and calls `look` on every sixth picture. */
  readonly play: (seconds: number, speed: number, look?: () => void, jump?: BodyState, name?: CharacterMoveName) => void;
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
  beforeEach(async () => {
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
    he.play(FIRST_POSE, 0, () => {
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

  it("never puts a foot through the floor while he runs, looked at in every picture (criterion 9)", () => {
    he.play(0.5, SPIRIT_WARRIOR.kit.runSpeed);
    const points = everyPoint(he, 1);
    let lowest = Infinity;
    for (let i = 0; i < 90; i++) he.play(FRAME, SPIRIT_WARRIOR.kit.runSpeed, () => (lowest = Math.min(lowest, ...he.pointsAt(points).map((p) => p.y))));
    expect(lowest).toBeGreaterThan(-0.03);
  });

  it("bends its feet at the toes: the front of each foot hangs mostly on the toe bone (the rule for new bodies)", () => {
    const rest = he.pointsAt(everyPoint(he, 1));
    const bones = he.body.skeleton.bones;
    const pulledBy = he.body.geometry.getAttribute("skinIndex");
    const weight = he.body.geometry.getAttribute("skinWeight");
    const onBone = (i: number, name: string): number =>
      [0, 1, 2, 3].reduce((sum, j) => sum + (bones[pulledBy.getComponent(i, j)]!.name.startsWith(name) ? weight.getComponent(i, j) : 0), 0);
    for (const side of ["Left", "Right"]) {
      const joint = he.boneAt(`${side}Toes`);
      const front = rest.map((_, i) => i).filter((i) => onBone(i, `${side}Foot`) + onBone(i, `${side}Toes`) > 0.5 && rest[i]!.z < joint.z);
      expect(front.length).toBeGreaterThan(0);
      const onToes = front.reduce((sum, i) => sum + onBone(i, `${side}Toes`), 0) / front.length;
      expect(onToes, side).toBeGreaterThan(MOSTLY_ON_TOES);
    }
  });

  it("stands upright, both soles flat, feet apart and turned out alike, fists clear of his body (criterion 18)", () => {
    const points = everyPoint(he, 1);
    const bonesOf = he.body.skeleton.bones;
    const pulledBy = he.body.geometry.getAttribute("skinIndex");
    const weight = he.body.geometry.getAttribute("skinWeight");
    const solePoints = ["Left", "Right"].map((side) => points.filter((i) => weight.getX(i) > 0.5 && bonesOf[pulledBy.getX(i)]!.name.startsWith(`${side}Foot`)));
    he.play(FIRST_POSE, 0, () => {
      expect(Math.abs(he.boneAt("Neck").z - he.boneAt("Hips").z)).toBeLessThan(0.03); // the user: no leaning back
      for (const sole of solePoints) expect(Math.abs(Math.min(...he.pointsAt(sole).map((p) => p.y)))).toBeLessThan(0.02);
      const out = ["Left", "Right"].map((side) => {
        const way = he.boneAt(`${side}Toes`).sub(he.boneAt(`${side}Foot`));
        return Math.abs(THREE.MathUtils.radToDeg(Math.atan2(way.x, -way.z)));
      });
      expect(Math.abs(out[0]! - out[1]!)).toBeLessThan(15);
      expect(he.boneAt("LeftFoot").distanceTo(he.boneAt("RightFoot"))).toBeGreaterThan(0.3);
      for (const side of ["Left", "Right"]) expect(Math.abs(he.boneAt(`${side}Hand`).x)).toBeGreaterThan(Math.abs(he.boneAt(`${side}UpperLeg`).x) + 0.15);
    });
  });

  it("passes into his fighting stance on feet that do not slide, and then moves in it (criterion 19)", () => {
    he.play(FIRST_POSE, 0);
    const before = ["LeftFoot", "RightFoot", "Hips"].map((name) => he.boneAt(name));
    const furthest = [0, 0, 0];
    const measure = (): void => ["LeftFoot", "RightFoot", "Hips"].forEach((name, i) => (furthest[i] = Math.max(furthest[i]!, he.boneAt(name).distanceTo(before[i]!))));
    he.play(1, 0, measure); // the pass itself: from 2.5 to 3 seconds
    expect(furthest[0]).toBeLessThan(0.02);
    expect(furthest[1]).toBeLessThan(0.02);
    he.play(STANCE_SECONDS, 0, measure);
    expect(furthest[2]).toBeGreaterThan(0.1);
  });

  it("in his fighting stance he stays around his spot, on the ground, with closed fists (criteria 6, 7 and 19)", () => {
    const points = everyPoint(he);
    he.play(IN_STANCE, 0);
    he.play(STANCE_SECONDS, 0, () => {
      expect(he.boneAt("Hips").setY(0).length()).toBeLessThan(0.3);
      expect(Math.abs(Math.min(...he.pointsAt(points).map((p) => p.y)))).toBeLessThan(0.03);
      for (const side of ["Left", "Right"]) expect(he.boneAt(`${side}MiddleDistal`).distanceTo(he.boneAt(`${side}MiddleProximal`))).toBeLessThan(0.045);
    });
  });

  it.each([[0, FIRST_POSE - 0.5], [SPIRIT_WARRIOR.kit.runSpeed!, 9]])("at %s m/s his body stays over its spot (criterion 6)", (speed, seconds) => {
    he.play(0.5, speed);
    he.play(seconds, speed, () => expect(he.boneAt("Hips").setY(0).length()).toBeLessThan(0.15));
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
  const pose = (jump: Partial<BodyState>, name: CharacterMoveName = "none"): void => he.play(1, 0, () => undefined, { ...IN_AIR, ...jump }, name);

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
    expect(moves.animations.map((c) => c.name)).toEqual(["stand", "run", "stance", "rise-left", "rise-right", "fall-left", "fall-right", "tuck", "fly"]);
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
