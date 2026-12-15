import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

const JSON_START = 20;
const LENGTHS = { file: 8, json: 12 };

interface GlbJson {
  readonly [part: string]: unknown;
  readonly meshes?: readonly { readonly primitives: readonly Record<string, unknown>[] }[];
}

function bytesOf(dataUrl: string): Uint8Array {
  return Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(",") + 1)), (c) => c.charCodeAt(0));
}

/** The same .glb without its colours, which need a browser and a graphics card to unpack. */
function withoutColours(file: Uint8Array): ArrayBuffer {
  const jsonEnd = JSON_START + new DataView(file.buffer).getUint32(LENGTHS.json, true);
  const { textures, images, samplers, materials, extensionsUsed, extensionsRequired, ...rest } = JSON.parse(new TextDecoder().decode(file.subarray(JSON_START, jsonEnd))) as GlbJson;
  const meshes = rest.meshes?.map((m) => ({ ...m, primitives: m.primitives.map(({ material, ...shape }) => shape) }));
  const json = new TextEncoder().encode(JSON.stringify({ ...rest, ...(meshes && { meshes }) }));
  const jsonLength = Math.ceil(json.length / 4) * 4;
  const glb = new Uint8Array(JSON_START + jsonLength + file.length - jsonEnd).fill(" ".charCodeAt(0));
  glb.set(file.subarray(0, JSON_START));
  glb.set(json, JSON_START);
  glb.set(file.subarray(jsonEnd), JSON_START + jsonLength);
  const lengths = new DataView(glb.buffer);
  lengths.setUint32(LENGTHS.file, glb.length, true);
  lengths.setUint32(LENGTHS.json, jsonLength, true);
  return glb.buffer;
}

/** Loads a .glb that a test imported with `?inline`. */
export function readModel(dataUrl: string): Promise<GLTF> {
  return new GLTFLoader().parseAsync(withoutColours(bytesOf(dataUrl)), "");
}

export function bodyOf(model: THREE.Object3D): THREE.SkinnedMesh {
  const body = model.getObjectByProperty("isSkinnedMesh", true);
  if (!(body instanceof THREE.SkinnedMesh)) throw new Error("the file has no body with bones");
  return body;
}
