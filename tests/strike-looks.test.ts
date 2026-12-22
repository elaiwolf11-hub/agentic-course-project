/**
 * Spec 015a behaviour 1, criteria 1, 2, 3, 10 and 11: the four strikes on Spirit Warrior's real model, picture by picture, at
 * the times the game reports them.
 */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import MOVES from "../public/models/spirit-warrior-moves.glb?inline";
import BODY from "../public/models/spirit-warrior.glb?inline";
import { ON_GROUND, type BodyState } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMove } from "../src/sim/characterMove";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { getMoveStats, STRIKES, type StrikeName } from "../src/sim/spiritConfig";
import { readModel } from "./modelFiles";

const FRAME = 1 / 60;
const DEGREES = 180 / Math.PI;
/** He stands with his feet on y = 0, facing -z. */
const PLACE = { x: 0, y: STICKMAN_FIGURE.height / 2, z: 0 };
const LIMB_BONES = ["Left", "Right"].flatMap((side) => ["UpperArm", "LowerArm", "Hand", "UpperLeg", "LowerLeg", "Foot"].map((part) => side + part));
const NO_MOVE: CharacterMove = { name: "none", progress: null };
/** A move that keeps him just as busy as a strike, so the same idle moves play, but poses nothing. */
const BUSY: CharacterMove = { name: "push", progress: null };
const RUNNING = 8;

class Striker {
  /** His front as each thigh and upper arm sees it: where they point it, his knees and elbows bend. */
  private readonly fronts = new Map<string, THREE.Vector3>();

  private constructor(readonly figure: ModelFigure) {
    figure.root.updateMatrixWorld(true); // still in his resting pose
    for (const bone of ["LeftUpperLeg", "RightUpperLeg", "LeftUpperArm", "RightUpperArm"]) {
      this.fronts.set(bone, new THREE.Vector3(0, 0, -1).applyQuaternion(this.turn(bone).invert()));
    }
  }

  static async ready(): Promise<Striker> {
    const [{ scene }, { animations }] = await Promise.all([readModel(BODY), readModel(MOVES)]);
    const striker = new Striker(new ModelFigure(withMoves(scene, animations), STICKMAN_FIGURE));
    for (let i = 0; i < 60; i++) striker.draw(NO_MOVE);
    return striker;
  }

  draw(move: CharacterMove, speed = 0, body: BodyState = ON_GROUND): void {
    this.figure.place(PLACE, 0, 0);
    this.figure.show(move, speed, FRAME, body);
    this.figure.root.updateMatrixWorld(true);
  }

  /** One strike from its start for `seconds`; `each` gets the seconds since its start on every picture. */
  strike(name: StrikeName, seconds: number, each?: (t: number) => void): void {
    const { guard } = getMoveStats(name);
    for (let i = 0; i < Math.round(seconds / FRAME); i++) {
      const t = i * FRAME;
      this.draw(t < guard ? { name, progress: t / guard } : NO_MOVE);
      each?.(t);
    }
  }

  /** The strikes up to and with `last`, as quick clicks give them; `each` gets the strike and the seconds since its start. */
  combo(last: StrikeName, each?: (name: StrikeName, t: number) => void): void {
    for (const name of STRIKES.slice(0, STRIKES.indexOf(last) + 1)) {
      const stats = getMoveStats(name);
      this.strike(name, name === last ? stats.guard + 0.4 : stats.next, (t) => each?.(name, t));
    }
  }

  at(bone: string): THREE.Vector3 {
    return this.figure.root.getObjectByName(bone)!.getWorldPosition(new THREE.Vector3());
  }

  private turn(bone: string): THREE.Quaternion {
    return this.figure.root.getObjectByName(bone)!.getWorldQuaternion(new THREE.Quaternion());
  }

  /** How far the lower part of a limb bends to the front of its upper part: 1 is a right angle forward, -1 one backward. */
  bend(upper: string, joint: string, end: string): number {
    const along = this.at(joint).sub(this.at(upper)).normalize();
    const front = this.fronts.get(upper)!.clone().applyQuaternion(this.turn(upper));
    return this.at(end).sub(this.at(joint)).normalize().dot(front.addScaledVector(along, -front.dot(along)).normalize());
  }

  /** The turn of every limb bone in his body's frame. */
  limbTurns(): THREE.Quaternion[] {
    const own = this.figure.root.children[0]!.getWorldQuaternion(new THREE.Quaternion()).invert();
    return LIMB_BONES.map((name) => own.clone().multiply(this.turn(name)));
  }

  /** The way every limb bone points in his body's frame; a hand has no bone after it, so it takes the way of its forearm. */
  limbWays(): THREE.Vector3[] {
    const own = this.figure.root.children[0]!.getWorldQuaternion(new THREE.Quaternion()).invert();
    const next: Readonly<Record<string, readonly [string, string]>> = {
      UpperArm: ["UpperArm", "LowerArm"], LowerArm: ["LowerArm", "Hand"], Hand: ["LowerArm", "Hand"],
      UpperLeg: ["UpperLeg", "LowerLeg"], LowerLeg: ["LowerLeg", "Foot"], Foot: ["Foot", "ToesEnd"],
    };
    return ["Left", "Right"].flatMap((side) => Object.values(next).map(([from, to]) => this.at(side + to).sub(this.at(side + from)).normalize().applyQuaternion(own)));
  }

  /** Where every limb bone is, in metres. */
  limbSpots(): THREE.Vector3[] {
    return LIMB_BONES.map((bone) => this.at(bone));
  }

  /** Degrees his hips face, + to his left. */
  facing(): number {
    const across = this.at("LeftUpperLeg").sub(this.at("RightUpperLeg"));
    return Math.atan2(across.z, -across.x) * DEGREES;
  }
}

/** How each strike looks as it lands. */
async function landed(name: StrikeName): Promise<Striker> {
  const striker = await Striker.ready();
  for (const before of STRIKES.slice(0, STRIKES.indexOf(name))) striker.strike(before, getMoveStats(before).next);
  striker.strike(name, getMoveStats(name).lands + FRAME);
  return striker;
}

describe("spec 015a: each strike lands on the screen when it hurts (criteria 1 and 3)", () => {
  const reach = (s: Striker, bone: string): number => -s.at(bone).z;
  const HIPS = "Hips";

  it("the swing: the left fist is out in front of him, at the height of a head", async () => {
    const s = await landed("swing");
    expect(reach(s, "LeftHand")).toBeGreaterThan(reach(s, "RightHand") + 0.1);
    expect(reach(s, "LeftHand")).toBeGreaterThan(0.3);
    expect(s.at("LeftHand").y).toBeGreaterThan(s.at("LeftUpperArm").y - 0.15);
  });

  it("before it he ducks low, then springs up", async () => {
    const s = await Striker.ready();
    const standing = s.at("Head").y;
    const heads: number[] = [];
    s.strike("swing", getMoveStats("swing").lands + FRAME, () => heads.push(s.at("Head").y));
    expect(standing - Math.min(...heads)).toBeGreaterThan(0.2);
    expect(heads.at(-1)! - Math.min(...heads)).toBeGreaterThan(0.15);
  });

  it("the liver punch: the left fist is out in front, at the side of a body, below the swing", async () => {
    const [swing, liver] = [await landed("swing"), await landed("liver")];
    expect(reach(liver, "LeftHand")).toBeGreaterThan(0.3);
    expect(liver.at("LeftHand").y).toBeLessThan(swing.at("LeftHand").y - 0.2);
    expect(liver.at("LeftHand").y).toBeGreaterThan(liver.at(HIPS).y);
  });

  it("the elbow: the right elbow leads, and his legs are wound up", async () => {
    const s = await landed("elbow");
    const others = ["LeftLowerArm", "LeftHand", "RightHand"].map((bone) => reach(s, bone));
    expect(reach(s, "RightLowerArm")).toBeGreaterThan(Math.max(...others));
    expect(s.at("RightLowerArm").y).toBeGreaterThan(s.at("Chest").y);
  });

  it("the kick: the right foot is far out and high while he leans away on his left foot", async () => {
    const s = await landed("kick");
    expect(reach(s, "RightFoot")).toBeGreaterThan(0.5);
    expect(s.at("RightFoot").y).toBeGreaterThan(s.at("Chest").y - 0.1);
    expect(s.at("LeftFoot").y).toBeLessThan(0.3);
    expect(reach(s, "Head")).toBeLessThan(reach(s, HIPS));
  });
});

describe("spec 015a criterion 2: the elbow, the switch and the kick are one spin to his right", () => {
  it("never turns back to the left between the elbow's start and the kick's landing", async () => {
    // Every moment the 4th click or a right click can start the kick, from the elbow's landing until he is back in his guard.
    const { lands, guard } = getMoveStats("elbow");
    for (let start = lands; start < guard; start += 0.05) {
      const s = await Striker.ready();
      s.strike("swing", getMoveStats("swing").next);
      s.strike("liver", getMoveStats("liver").next);
      let before = s.facing();
      let turned = 0;
      let furthest = 0;
      const follow = (): void => {
        const now = s.facing();
        turned += ((now - before + 540) % 360) - 180;
        before = now;
        furthest = Math.min(furthest, turned);
        expect(turned - furthest, `back to the left, kick after ${start.toFixed(2)} s`).toBeLessThan(4);
      };
      s.strike("elbow", start, follow);
      s.strike("kick", getMoveStats("kick").lands + FRAME, follow);
      expect(turned, `kick after ${start.toFixed(2)} s`).toBeLessThan(-200);
    }
  });

  it("a late kick comes from his guard, with no spin before it (reading 3)", async () => {
    const s = await Striker.ready();
    let before = s.facing();
    let turned = 0;
    const all: number[] = [];
    s.strike("kick", getMoveStats("kick").lands + FRAME, () => {
      const now = s.facing();
      turned += ((now - before + 540) % 360) - 180;
      before = now;
      all.push(turned);
    });
    expect(Math.max(...all) - Math.min(...all)).toBeLessThan(180);
  });
});

describe("spec 015a criterion 11: his joints, his limbs and his standing foot", () => {
  /** Degrees a limb bone turns about itself in one picture, beyond the way it swings; more would be a flip. */
  const FLIP = 60;

  /** Looks at every picture it is called on; lists the flipped limbs, the joints bent the wrong way and the hands inside him. */
  function watch(s: Striker): { look: (when: string) => void; flips: string[]; wrong: string[]; through: string[] } {
    let before = { turns: s.limbTurns(), ways: s.limbWays() };
    const [flips, wrong, through]: string[][] = [[], [], []];
    const look = (when: string): void => {
      const now = { turns: s.limbTurns(), ways: s.limbWays() };
      now.turns.forEach((turn, i) => {
        const by = (turn.angleTo(before.turns[i]!) - now.ways[i]!.angleTo(before.ways[i]!)) * DEGREES;
        if (by > FLIP) flips!.push(`${when} ${LIMB_BONES[i]} ${by.toFixed(0)}`);
      });
      before = now;
      const trunk = new THREE.Line3(s.at("Hips"), s.at("Neck"));
      for (const side of ["Left", "Right"]) {
        const knee = s.bend(`${side}UpperLeg`, `${side}LowerLeg`, `${side}Foot`);
        const elbow = s.bend(`${side}UpperArm`, `${side}LowerArm`, `${side}Hand`);
        if (knee > 0.02) wrong!.push(`${when} ${side} knee ${knee.toFixed(2)}`);
        if (elbow < -0.02) wrong!.push(`${when} ${side} elbow ${elbow.toFixed(2)}`);
        const hand = s.at(`${side}Hand`);
        const near = trunk.closestPointToPoint(hand, true, new THREE.Vector3()).distanceTo(hand);
        const head = s.at("Head").distanceTo(hand);
        if (near < 0.13 || head < 0.1) through!.push(`${when} ${side} hand trunk ${near.toFixed(2)} head ${head.toFixed(2)}`);
      }
    };
    return { look, flips: flips!, wrong: wrong!, through: through! };
  }

  it("no knee bends forward, no elbow bends backward and no limb flips, through the whole combo", async () => {
    const s = await Striker.ready();
    const { look, flips, wrong } = watch(s);
    s.combo("kick", (name, t) => look(`${name} ${t.toFixed(2)}`));
    expect(flips).toEqual([]);
    expect(wrong).toEqual([]);
  });

  it("no hand passes through his own trunk or head", async () => {
    const s = await Striker.ready();
    const { look, through } = watch(s);
    s.combo("kick", (name, t) => look(`${name} ${t.toFixed(2)}`));
    expect(through).toEqual([]);
  });

  it.each(["swing", "liver", "elbow"] as const)("a right click's kick at any moment of the %s looks as clean (behaviour 4)", async (name) => {
    const kick = getMoveStats("kick");
    for (let start = FRAME; start < getMoveStats(name).guard; start += 0.05) {
      const s = await Striker.ready();
      for (const before of STRIKES.slice(0, STRIKES.indexOf(name))) s.strike(before, getMoveStats(before).next);
      s.strike(name, start);
      const { look, flips, wrong, through } = watch(s);
      const spots: THREE.Vector3[] = [];
      s.strike("kick", kick.guard, (t) => {
        look(`${start.toFixed(2)} s in, kick ${t.toFixed(2)}`);
        if (Math.abs(t - kick.lands) < 2 * FRAME) spots.push(s.at("LeftFoot").setY(0));
      });
      expect([...flips, ...wrong, ...through]).toEqual([]);
      expect(Math.max(...spots.map((spot) => spot.distanceTo(spots[0]!))), `${start.toFixed(2)} s in`).toBeLessThan(0.01);
    }
  });

  it("his lowest foot stays on the ground", async () => {
    const s = await Striker.ready();
    const low = (): number => Math.min(...["LeftFoot", "RightFoot", "LeftToesEnd", "RightToesEnd"].map((bone) => s.at(bone).y));
    const standing = low();
    s.combo("kick", (name, t) => expect(Math.abs(low() - standing), `${name} ${t.toFixed(2)}`).toBeLessThan(0.12));
  });

  it("the foot he stands on does not slide while a strike lands", async () => {
    // From the end of his small step, just before the landing, until the strike has gone through.
    const LANDING = { from: -1.5 * FRAME, to: 2.5 * FRAME };
    for (const name of STRIKES) {
      const s = await Striker.ready();
      const { lands } = getMoveStats(name);
      const spots: THREE.Vector3[] = [];
      s.combo(name, (strike, t) => {
        if (strike === name && t - lands >= LANDING.from && t - lands <= LANDING.to) spots.push(s.at("LeftFoot").setY(0));
      });
      expect(spots.length).toBeGreaterThan(2);
      expect(Math.max(...spots.map((spot) => spot.distanceTo(spots[0]!))), name).toBeLessThan(0.01);
    }
  });
});

describe("spec 015a: what takes him out of a strike", () => {
  it.each(["superman", "pinned"] as const)("%s in the middle of any strike looks at once as it does without a combo (criterion 10)", async (name) => {
    for (const strike of STRIKES) {
      const [striking, plain] = [await Striker.ready(), await Striker.ready()];
      const length = getMoveStats(strike).lands;
      striking.strike(strike, length);
      for (let i = 0; i < Math.round(length / FRAME); i++) plain.draw(BUSY);
      for (const s of [striking, plain]) s.draw({ name, progress: null }, 0, { ...ON_GROUND, grounded: false }); // the very next picture
      const other = plain.limbSpots();
      striking.limbSpots().forEach((spot, i) => expect(spot.distanceTo(other[i]!), `${strike}: ${LIMB_BONES[i]}`).toBeLessThan(0.01));
    }
  });

  it("running off after the landing, he runs instead of sliding along in the strike's pose (behaviour 3)", async () => {
    const [striking, plain] = [await Striker.ready(), await Striker.ready()];
    const { lands, guard } = getMoveStats("elbow");
    for (let t = 0; t < lands; t += FRAME) {
      striking.draw({ name: "elbow", progress: t / guard });
      plain.draw(BUSY);
    }
    for (let t = lands; t < lands + 0.4; t += FRAME) {
      striking.draw({ name: "elbow", progress: t / guard }, RUNNING);
      plain.draw(BUSY, RUNNING);
    }
    const other = plain.limbTurns();
    striking.limbTurns().forEach((turn, i) => expect(turn.angleTo(other[i]!) * DEGREES, LIMB_BONES[i]).toBeLessThan(3));
  });

  it.each([
    ["then jumps", { ...ON_GROUND, grounded: false }, RUNNING],
    ["then stops", ON_GROUND, 0],
  ] as const)("once he has run off he %s, and the strike's pose does not come back", async (_then, body, speed) => {
    for (const name of ["elbow", "kick"] as const) {
      const [striking, plain] = [await Striker.ready(), await Striker.ready()];
      const { lands, guard } = getMoveStats(name);
      const ranOffAt = lands + 0.12;
      for (let t = 0; t < guard; t += FRAME) {
        const [now, pace] = t > ranOffAt + 0.05 ? [body, speed] : [ON_GROUND, t > lands ? RUNNING : 0];
        striking.draw({ name, progress: t / guard }, pace, now);
        plain.draw(BUSY, pace, now);
      }
      const other = plain.limbSpots();
      striking.limbSpots().forEach((spot, i) => expect(spot.distanceTo(other[i]!), `${name}: ${LIMB_BONES[i]}`).toBeLessThan(0.05));
    }
  });

  it("a short run late in the elbow does not make the kick turn him back to the left (criterion 2)", async () => {
    const { lands, guard } = getMoveStats("elbow");
    const kick = getMoveStats("kick");
    const back: string[] = [];
    for (let runs = lands + 0.13; runs < guard - 0.05; runs += 0.05) {
      for (let kicks = runs + 2 * FRAME; kicks < guard; kicks += 0.05) {
        const s = await Striker.ready();
        const turn = (): number => s.figure.root.children[0]!.rotation.y * DEGREES;
        for (let t = 0; t < kicks; t += FRAME) s.draw({ name: "elbow", progress: t / guard }, t > runs ? RUNNING : 0);
        let [before, turned, furthest, worst] = [turn(), 0, 0, 0];
        for (let t = 0; t < kick.lands + FRAME; t += FRAME) {
          s.draw({ name: "kick", progress: t / kick.guard });
          turned += ((((turn() - before + 180) % 360) + 360) % 360) - 180;
          before = turn();
          furthest = Math.min(furthest, turned);
          worst = Math.max(worst, turned - furthest);
        }
        if (worst > 4) back.push(`runs ${runs.toFixed(2)} kicks ${kicks.toFixed(2)}: ${worst.toFixed(0)}`);
      }
    }
    expect(back).toEqual([]);
  });

  it("half a second after the combo he stands exactly as if there had been none", async () => {
    const [striking, plain] = [await Striker.ready(), await Striker.ready()];
    striking.combo("kick", (name, t) => plain.draw(t < getMoveStats(name).guard ? BUSY : NO_MOVE));
    const other = plain.limbTurns();
    striking.limbTurns().forEach((turn, i) => expect(turn.angleTo(other[i]!) * DEGREES, LIMB_BONES[i]).toBeLessThan(0.5));
    expect(striking.figure.root.children[0]!.position.length()).toBeCloseTo(0, 5);
  });
});
