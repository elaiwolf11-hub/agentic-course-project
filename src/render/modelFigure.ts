/**
 * Spec 008b: Spirit Warrior's Rodin model behind the 008a figure interface, unless `?model=stickman` asks for the
 * Stickman. Its bones stand, run, jump and fly (008d); turning, the flight's lean, the flip and the pinned squash move
 * the whole body.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import decoderScriptUrl from "three/examples/jsm/libs/basis/basis_transcoder.js?url";
import decoderBinaryUrl from "three/examples/jsm/libs/basis/basis_transcoder.wasm?url";
import type { Vec3 } from "../sim/attacks";
import { sinceLanding, strikeOf, type CharacterMove } from "../sim/characterMove";
import type { CharacterChoice } from "../sim/characters";
import type { FigureSpec } from "../sim/figureSpec";
import { castFigureShadow, wearCharacterLook } from "./characterLook";
import { ON_GROUND, type CharacterFigure, type BodyState } from "./figure";
import { FlightMotion } from "./flightMotion";
import { Flip } from "./flip";
import { LimbPoser } from "./limbPoser";
import { download, loadWithRetries, type LoadTry } from "./modelLoad";
import { ModelMoves, requireMoves } from "./modelMoves";
import { squashPressed } from "./stickman";
import { StrikeMotion, type PlayedStrike } from "./strikeMotion";

const OPTION = "model";
const STICKMAN_VALUE = "stickman";
/** Relative to the page, so the game works under any address. */
const MODEL_URL = "models/spirit-warrior.glb";
/** The moves, apart from the body, so a new body does not touch them (spec 008d reading 7). */
const MOVES_URL = "models/spirit-warrior-moves.glb";
/** Rodin's front is +z; a figure faces -z. */
const MODEL_TURN = Math.PI;
/** The bones at the tips of his feet. */
const TOE_TIPS = ["LeftToesEnd", "RightToesEnd"];
/** Spec 015a: running off faster than this (m/s) breaks off a strike's way back to his guard, this long after it landed. */
const RUNS_OFF_SPEED = 2;
const RUNS_OFF_AFTER = 0.12;

/** Spec 008d criterion 20: read once at load; the Test Character always stays the stickman. */
export function showsRodinModel(search: string, character: CharacterChoice): boolean {
  return character.id === "spirit-warrior" && new URLSearchParams(search).get(OPTION) !== STICKMAN_VALUE;
}

export class ModelFigure implements CharacterFigure {
  /** Its origin is the body's centre; the model hangs inside it, scaled, turned and moved to fit (readings 1, 2 and 5). */
  readonly root = new THREE.Group();
  /** Null for a model without moves: it keeps the pose of its file. */
  private readonly moves: ModelMoves | null;
  /** Holds the model and turns it about the body's middle in a flip, so the root stays with the game's body. */
  private readonly flipping = new THREE.Group();
  private readonly flip = new Flip();
  /** The looks of Flight (spec 014). Null for a model without the bones they need. */
  private readonly flightMotion: FlightMotion | null;
  /** The strikes of his combo (spec 015a). Null for a model without the bones they need. */
  private readonly strikes: StrikeMotion | null;
  /** Empty when the model lacks one of them. */
  private readonly toeTips: readonly THREE.Object3D[];
  /** What the game said for the picture before. */
  private last = ON_GROUND;
  /** He jumped in the air during a blow: the flip starts once the blow is over (reading 15). */
  private flipWaits = false;

  constructor(
    model: THREE.Object3D,
    readonly spec: FigureSpec,
  ) {
    model.updateMatrixWorld(true); // his bones must stand in place before he is measured
    const limbs = LimbPoser.for(model);
    this.flightMotion = limbs && new FlightMotion(limbs);
    const box = new THREE.Box3().setFromObject(model, true);
    const size = box.getSize(new THREE.Vector3());
    if (!(size.y > 0)) throw new Error("the model has no body to draw");
    const centre = box.getCenter(new THREE.Vector3());
    const fit = new THREE.Group();
    fit.add(model);
    model.position.sub(centre);
    fit.scale.setScalar(spec.height / size.y);
    fit.rotation.y = MODEL_TURN;
    this.flipping.add(fit);
    this.root.add(this.flipping);
    const strikeLimbs = limbs && LimbPoser.for(model); // its own, for a strike lies over the pose of Flight
    this.strikes = strikeLimbs && StrikeMotion.for(strikeLimbs, model, this.flipping, spec.height);
    const tips = TOE_TIPS.map((name) => model.getObjectByName(name));
    this.toeTips = tips.every((tip) => tip !== undefined) ? tips : [];
    this.moves = model.animations.length > 0 ? new ModelMoves(model, model.animations) : null;
    this.root.rotation.order = "YXZ"; // turn to the heading first, then lean forward along it, as the stickman
    this.root.traverse((o) => {
      if (o instanceof THREE.SkinnedMesh) o.frustumCulled = false; // three.js measures it in one pose and could hide it in another
    });
    castFigureShadow(this.root);
  }

  get leansInFlight(): boolean {
    return this.flightMotion !== null;
  }

  place(centre: Vec3, heading: number, lean: number): void {
    this.root.position.set(centre.x, centre.y, centre.z);
    this.root.rotation.y = heading;
    this.root.rotation.x = -lean;
  }

  show(move: CharacterMove, groundSpeed = 0, dt = 0, body = ON_GROUND): void {
    this.root.scale.set(1, 1, 1);
    const busy = move.name !== "none" || body.hits > this.last.hits;
    this.followJumps(body, move, dt);
    this.strikes?.letGo(); // the other way round from how they were put on
    this.flightMotion?.letGo();
    switch (move.name) {
      case "pinned":
        squashPressed(this.root, this.spec.height);
        this.moves?.holdStanding(dt);
        break;
      case "superman":
        this.moves?.inFlight(dt);
        break;
      case "none":
      case "push":
      case "punch-left":
      case "punch-right":
      case "swing":
      case "liver":
      case "elbow":
      case "kick":
        if (body.flight) this.moves?.inNormalFlight(busy, dt); // spec 014
        else if (body.grounded) this.moves?.onGround(groundSpeed, busy, dt);
        else this.moves?.inAir(body.climb, this.flip.tuck, dt);
        break;
      default:
        move.name satisfies never;
    }
    this.turnWholeBody(move, busy, body, dt);
    this.showStrike(move, groundSpeed, body, dt);
  }

  /** Spec 015a: the strike of his combo, over everything else. The feet beam and a pin take him out of it at once. */
  private showStrike(move: CharacterMove, groundSpeed: number, { grounded }: BodyState, dt: number): void {
    if (move.name === "superman" || move.name === "pinned") this.strikes?.drop();
    const strike = strikeOf(move);
    const runsOff = (thrown: PlayedStrike): boolean => grounded && groundSpeed > RUNS_OFF_SPEED && sinceLanding(thrown) > RUNS_OFF_AFTER;
    this.strikes?.show(strike && !runsOff(strike) ? strike : null, grounded, dt);
  }

  /** The flip of a jump, and in Flight how his body lies along it and his limbs trail, over the moves played above (spec 014). */
  private turnWholeBody(move: CharacterMove, busy: boolean, { flight, grounded }: BodyState, dt: number): void {
    this.flipping.rotation.x = -this.flip.angle;
    if (!this.flightMotion) return;
    const liesItsOwnWay = move.name === "superman" || move.name === "pinned";
    const now = flight && !liesItsOwnWay ? { ...flight, grounded, busy, heading: this.root.rotation.y } : null;
    const { lean, roll, tip, offset } = this.flightMotion.advance(now, dt);
    this.flightMotion.pose();
    this.flipping.rotation.set(-this.flip.angle - lean, roll, tip);
    this.flipping.position.copy(offset);
  }

  /** Between the tips of his feet, wherever his pose puts them. */
  feetBeamStart(): Vec3 | null {
    if (this.toeTips.length === 0) return null;
    this.root.updateWorldMatrix(true, true);
    const middle = new THREE.Vector3();
    for (const tip of this.toeTips) middle.add(tip.getWorldPosition(new THREE.Vector3()));
    return middle.divideScalar(this.toeTips.length);
  }

  /** Every jump raises the other knee, and a jump in the air is a flip (criteria 16 and 17). */
  private followJumps(body: BodyState, move: CharacterMove, dt: number): void {
    const mayFlip = !body.grounded && move.name === "none";
    if (body.jumps > this.last.jumps) this.moves?.jump();
    if (body.airJumps > this.last.airJumps) this.flipWaits = true;
    this.last = body;
    if (this.flipWaits && mayFlip) this.flip.start();
    if (mayFlip || body.grounded || move.name === "superman" || move.name === "pinned") this.flipWaits = false;
    this.flip.advance(dt, !mayFlip);
  }
}

/** The loader hands over a model without its colours when only the texture fails; that counts as a failed load too. */
export function withColours(model: THREE.Object3D): THREE.Object3D {
  model.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o.material as THREE.MeshStandardMaterial).map) throw new Error("the model's colour texture did not load");
  });
  return model;
}

/** What Spirit Warrior's loaded model needs before it is drawn: his colours, and the drawn look turned on (spec 008c reading 1). */
export function readySpiritWarrior(model: THREE.Object3D): THREE.Object3D {
  return wearCharacterLook(withColours(model));
}

/** Gives a loaded body the moves of the moves file. Throws, as a failed load, when the body lacks a bone they need. */
export function withMoves(model: THREE.Object3D, moves: THREE.AnimationClip[]): THREE.Object3D {
  requireMoves(model, moves);
  model.animations = moves;
  return model;
}

/**
 * Loads the packed model and its moves. Its colours are a KTX2 texture, whose decoder ships in the game's own build. All the files
 * are downloaded here, not by three.js, so every arriving part counts as progress and a stuck download can be cancelled.
 */
export async function loadRodinModel(renderer: THREE.WebGLRenderer, progress: () => void, cancelled: AbortSignal): Promise<THREE.Object3D> {
  const [model, moves, script, binary] = await Promise.all([
    download(MODEL_URL, progress, cancelled),
    download(MOVES_URL, progress, cancelled),
    download(decoderScriptUrl, progress, cancelled),
    download(decoderBinaryUrl, progress, cancelled),
  ]);
  const scriptUrl = URL.createObjectURL(script);
  const binaryUrl = URL.createObjectURL(binary);
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => (url.endsWith("basis_transcoder.js") ? scriptUrl : url.endsWith("basis_transcoder.wasm") ? binaryUrl : url));
  const textures = new KTX2Loader(manager).setTranscoderPath("decoder/").detectSupport(renderer);
  // The signal also fires after a load that worked, so this runs once for every try.
  cancelled.addEventListener("abort", () => {
    textures.dispose();
    URL.revokeObjectURL(scriptUrl);
    URL.revokeObjectURL(binaryUrl);
  });
  const { scene } = await new GLTFLoader().setKTX2Loader(textures).parseAsync(await model.arrayBuffer(), "");
  const { animations } = await new GLTFLoader().parseAsync(await moves.arrayBuffer(), "");
  return withMoves(readySpiritWarrior(scene), animations);
}

/** Puts the model in the stickman's place in the scene. Rejects when every try failed: there is no stickman instead. */
export async function modelInPlaceOf(
  scene: THREE.Scene,
  stickman: CharacterFigure,
  load: LoadTry<THREE.Object3D>,
): Promise<CharacterFigure> {
  const figure = await loadWithRetries(async (progress, cancelled) => new ModelFigure(await load(progress, cancelled), stickman.spec));
  scene.remove(stickman.root);
  scene.add(figure.root);
  return figure;
}
