/**
 * Spec 008b: Spirit Warrior's Rodin model behind the 008a figure interface, shown only with `?model=rodin`. It has no
 * bones yet, so it holds one still pose; turning, the flight's lean and the pinned squash move the whole body.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import decoderScriptUrl from "three/examples/jsm/libs/basis/basis_transcoder.js?url";
import decoderBinaryUrl from "three/examples/jsm/libs/basis/basis_transcoder.wasm?url";
import type { Vec3 } from "../sim/attacks";
import type { CharacterMove } from "../sim/characterMove";
import type { CharacterChoice } from "../sim/characters";
import type { FigureSpec } from "../sim/figureSpec";
import { isOutline, wearCharacterLook } from "./characterLook";
import type { CharacterFigure } from "./figure";
import { download, loadWithRetries, type LoadTry } from "./modelLoad";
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
      if (o instanceof THREE.SkinnedMesh) o.frustumCulled = false; // three.js measures it in one pose and could hide it in another
      o.castShadow = !isOutline(o); // spec 006a item 4: every figure casts a ground shadow (008c reading 8: its line does not)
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

/** What Spirit Warrior's loaded model needs before it is drawn: his colours, and the drawn look turned on (spec 008c reading 1). */
export function readySpiritWarrior(model: THREE.Object3D): THREE.Object3D {
  return wearCharacterLook(withColours(model));
}

/**
 * Loads the packed model. Its colours are a KTX2 texture, whose decoder ships in the game's own build. All three files
 * are downloaded here, not by three.js, so every arriving part counts as progress and a stuck download can be cancelled.
 */
export async function loadRodinModel(renderer: THREE.WebGLRenderer, progress: () => void, cancelled: AbortSignal): Promise<THREE.Object3D> {
  const [model, script, binary] = await Promise.all([
    download(MODEL_URL, progress, cancelled),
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
  return readySpiritWarrior(scene);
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
