/**
 * Spec 008d criterion 9: makes a second body on Spirit Warrior's bones, to test that a new body plays the same moves
 * with only its model file replaced. It is made of plain blocks, shorter and wider than he is, in one flat colour.
 *
 *   node scripts/make-second-body.mjs public/models/spirit-warrior.glb tests/fixtures/second-body.glb
 *
 * To see it in the game, put it in the place of public/models/spirit-warrior.glb and open the game with ?model=rodin.
 */
import * as THREE from "three";
import { growingGlb, readGlb, readNumbers } from "./glb.mjs";

/** One teal dot: the game takes a body without a colour picture for a failed load. */
const COLOUR_PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGPQmDYNAAI+AVWYjjQFAAAAAElFTkSuQmCC";
const SOLE = 0;
/** Blocks from one bone to the next, `thick` metres wide and deep. */
const LIMBS = [
  ["Hips", "Spine", 0.34], ["Spine", "UpperChest", 0.36], ["UpperChest", "Neck", 0.4], ["Neck", "Head", 0.14],
  ...["Left", "Right"].flatMap((side) => [
    [`${side}UpperArm`, `${side}LowerArm`, 0.13], [`${side}LowerArm`, `${side}Hand`, 0.11],
    [`${side}UpperLeg`, `${side}LowerLeg`, 0.17], [`${side}LowerLeg`, `${side}Foot`, 0.13],
  ]),
];
/** Blocks of their own on one bone: the middle (from the bone) and the size, in metres. A foot reaches down to the sole. */
const ENDS = [
  ["Head", [0, 0.11, 0.02], [0.24, 0.24, 0.26]],
  ["LeftHand", [0.05, -0.03, 0.01], [0.13, 0.13, 0.13]], ["RightHand", [-0.05, -0.03, 0.01], [0.13, 0.13, 0.13]],
  ["LeftFoot", null, [0.13, 0, 0.3]], ["RightFoot", null, [0.13, 0, 0.3]],
];

const [from, to] = process.argv.slice(2);
if (!from || !to) throw new Error("usage: <body with bones.glb> <out.glb>");

const source = readGlb(from);
const { joints, inverseBindMatrices } = source.json.skins[0];
const inverses = readNumbers(source, inverseBindMatrices, 16);
const names = joints.map((node) => source.json.nodes[node].name);
const boneAt = (name) => {
  const bone = names.indexOf(name);
  if (bone < 0) throw new Error(`${from} has no bone ${name}`);
  return new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(inverses, bone * 16).invert());
};

const blocks = [...LIMBS.map(limb), ...ENDS.map(end)];
write();

function limb([bone, next, thick]) {
  const [a, b] = [boneAt(bone), boneAt(next)];
  const along = b.clone().sub(a);
  const shape = new THREE.BoxGeometry(thick, along.length() + thick / 2, thick);
  shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.clone().normalize()));
  return { bone, shape: shape.translate(...a.add(b).divideScalar(2).toArray()) };
}

function end([bone, middle, [x, y, z]]) {
  const at = boneAt(bone);
  if (middle) return { bone, shape: new THREE.BoxGeometry(x, y, z).translate(...at.add(new THREE.Vector3(...middle)).toArray()) };
  const height = at.y - SOLE;
  return { bone, shape: new THREE.BoxGeometry(x, height, z).translate(at.x, SOLE + height / 2, at.z + z / 4) };
}

function write() {
  const out = growingGlb();
  const all = (name) => new Float32Array(blocks.flatMap(({ shape }) => [...shape.getAttribute(name).array]));
  const points = all("position");
  const count = points.length / 3;
  const box = new THREE.Box3().setFromArray(points);
  const index = new Uint16Array(blocks.flatMap(({ shape }, i) => {
    const before = blocks.slice(0, i).reduce((sum, b) => sum + b.shape.getAttribute("position").count, 0);
    return [...shape.index.array].map((k) => k + before);
  }));
  const boneOfPoint = blocks.flatMap(({ bone, shape }) => Array(shape.getAttribute("position").count).fill(names.indexOf(bone)));
  const attributes = {
    POSITION: out.addNumbers(points, "VEC3", count, { min: box.min.toArray(), max: box.max.toArray() }),
    NORMAL: out.addNumbers(all("normal"), "VEC3", count),
    TEXCOORD_0: out.addNumbers(all("uv"), "VEC2", count),
    JOINTS_0: out.addNumbers(new Uint8Array(boneOfPoint.flatMap((bone) => [bone, 0, 0, 0])), "VEC4", count),
    WEIGHTS_0: out.addNumbers(new Float32Array(boneOfPoint.flatMap(() => [1, 0, 0, 0])), "VEC4", count),
  };
  const indices = out.addNumbers(index, "SCALAR", index.length);
  const { json } = out;
  json.images = [{ bufferView: out.addBytes(Buffer.from(COLOUR_PNG, "base64")), mimeType: "image/png" }];
  json.textures = [{ source: 0 }];
  json.materials = [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0 } }];
  json.meshes = [{ primitives: [{ attributes, indices, material: 0 }] }];
  addBones(out);
  out.write(to);
  console.log(`${to}: ${blocks.length} blocks on ${names.length} bones`);
}

/** The bones exactly as in the source: the same names and the same resting pose. */
function addBones({ json, addNumbers }) {
  const { nodes } = source.json;
  const skeleton = nodes.findIndex((n) => n.name === "Skeleton");
  const kept = [...joints, skeleton];
  const moved = (node) => kept.indexOf(node);
  json.nodes = kept.map((node) => ({ ...nodes[node], ...(nodes[node].children && { children: nodes[node].children.map(moved) }) }));
  json.skins = [{ joints: joints.map(moved), inverseBindMatrices: addNumbers(inverses, "MAT4", joints.length) }];
  json.scenes[0].nodes = [moved(skeleton), json.nodes.push({ name: "SecondBody", mesh: 0, skin: 0 }) - 1];
}
