/**
 * Spec 008b: Spirit Warrior's Rodin model behind the 008a figure interface, shown only with `?model=rodin`. It has no
 * bones yet, so it holds one still pose; turning, the flight's lean and the pinned squash move the whole body.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import type { Vec3 } from "../sim/attacks";
import type { CharacterMove } from "../sim/characterMove";
import type { CharacterChoice } from "../sim/characters";
import type { FigureSpec } from "../sim/figureSpec";
import type { CharacterFigure } from "./figure";
import { squashPressed } from "./stickman";

const OPTION = "model";
const RODIN_VALUE = "rodin";
/** Relative to the page, so the game works under any address. */
const MODEL_URL = "models/spirit-warrior.glb";
/** Rodin's front is +z; a figure faces -z. */
const MODEL_TURN = Math.PI;

/** Reading 4: read once at load; the Test Character always stays the stickman. */
export function showsRodinModel(search: string, character: CharacterChoice): boolean {
  return character.id === "spirit-warrior" && new URLSearchParams(search).get(OPTION) === RODIN_VALUE;
}

export class ModelFigure implements CharacterFigure {
  /** Its origin is the body's centre; the model hangs inside it, scaled, turned and moved to fit (readings 1, 2 and 5). */
  readonly root = new THREE.Group();

  constructor(
    model: THREE.Object3D,
    readonly spec: FigureSpec,
  ) {
    const box = new THREE.Box3().setFromObject(model, true);
    const size = box.getSize(new THREE.Vector3());
    if (!(size.y > 0)) throw new Error("the model has no body to draw");
    const centre = box.getCenter(new THREE.Vector3());
    const fit = new THREE.Group();
    fit.add(model);
    model.position.sub(centre);
    fit.scale.setScalar(spec.height / size.y);
    fit.rotation.y = MODEL_TURN;
    this.root.add(fit);
    this.root.rotation.order = "YXZ"; // turn to the heading first, then lean forward along it, as the stickman
    this.root.traverse((o) => {
      o.castShadow = true; // spec 006a item 4: every figure casts a ground shadow
    });
  }

  place(centre: Vec3, heading: number, lean: number): void {
    this.root.position.set(centre.x, centre.y, centre.z);
    this.root.rotation.y = heading;
    this.root.rotation.x = -lean;
  }

  show(move: CharacterMove): void {
    this.root.scale.set(1, 1, 1);
    if (move.name === "pinned") squashPressed(this.root, this.spec.height);
  }
}

/** The loader hands over a model without its colours when only the texture fails; that counts as a failed load too. */
export function withColours(model: THREE.Object3D): THREE.Object3D {
  model.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o.material as THREE.MeshStandardMaterial).map) throw new Error("the model's colour texture did not load");
  });
  return model;
}

/** Loads the packed model. Its colours are a KTX2 texture, whose decoder ships in the game's own build. */
export async function loadRodinModel(renderer: THREE.WebGLRenderer): Promise<THREE.Object3D> {
  const textures = new KTX2Loader().detectSupport(renderer);
  try {
    return withColours((await new GLTFLoader().setKTX2Loader(textures).loadAsync(MODEL_URL)).scene);
  } finally {
    textures.dispose();
  }
}

/** Puts the model in the stickman's place in the scene; if it cannot load, the stickman stays (reading 8). */
export async function modelOrStickman(
  scene: THREE.Scene,
  stickman: CharacterFigure,
  load: () => Promise<THREE.Object3D>,
): Promise<CharacterFigure> {
  try {
    const figure = new ModelFigure(await load(), stickman.spec);
    scene.remove(stickman.root);
    scene.add(figure.root);
    return figure;
  } catch (error: unknown) {
    console.warn("The Rodin model could not load; Spirit Warrior stays the stickman.", error);
    return stickman;
  }
}
