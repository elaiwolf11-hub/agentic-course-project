/**
 * Spec 008d: turns a rigged .fbx into the two files the game loads: a body with bones, and the moves apart from it.
 * The body's points, colours and packed texture come from a .glb of the same body without bones; the .fbx gives the
 * bones, how they pull on the body, and the moves.
 *
 *   node scripts/pack-rigged-model.mjs <rigged.fbx> <body without bones.glb> <out body.glb> <out moves.glb> [--steady-chin] <clip=name> ...
 *
 * Spirit Warrior's own files were made with: --steady-chin 000093=stand 000067=run 000040=stance
 * The moves file also gets his still poses for the air, made from the move called "stand" (scripts/still-poses.mjs).
 * A new body with the same bone names and resting pose needs only its body file; the moves file stays as it is.
 *   --steady-chin  lets the head alone carry the chin and jaw (spec 008d reading 13)
 */
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { growingGlb, readGlb, readNumbers } from "./glb.mjs";
import { stillPoses } from "./still-poses.mjs";
import { strongStand } from "./strong-stand.mjs";

const CM = 0.01;
/** The .fbx keeps the body lying down (z is up); the .glb has y up. */
const TO_FBX = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
const SAME_SPOT = 1e-4;
const SAME_VALUE = 1e-5;
/** three.js lets at most 4 bones pull on one spot (spec 008d reading 8). */
const BONES_PER_SPOT = 4;
/** Where the chin and jaw are, in cm from the jaw bone: [nothing, all of it] for the head's share. */
const CHIN = { forward: [2, 10], up: [-7.3, -1.8], sidesForward: [-1, 4], sidesAboveJaw: [-4, 3], halfWidth: 11 };
/** A move may sway this many of the .fbx's units between its first and last moment; more is travel over the ground. */
const NO_TRAVEL = 0.005;

const steadyChin = process.argv.includes("--steady-chin");
const [fbxPath, bodyPath, outBody, outMoves, ...clipArgs] = process.argv.slice(2).filter((a) => a !== "--steady-chin");
if (!fbxPath || !bodyPath || !outBody || !outMoves || clipArgs.length === 0) {
  throw new Error("usage: <rigged.fbx> <body without bones.glb> <out body.glb> <out moves.glb> [--steady-chin] <clip=name> ...");
}

const rig = await readRig(fbxPath);
const bones = rig.mesh.skeleton.bones;
packBody();
packMoves();

async function readRig(path) {
  // FBXLoader only touches the page to start loading pictures, which are not needed here.
  globalThis.window = globalThis;
  globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, set src(_) {} }) };
  const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
  const file = readFileSync(path);
  const scene = new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), "");
  scene.updateMatrixWorld(true);
  const mesh = scene.getObjectByProperty("isSkinnedMesh", true);
  if (!mesh) throw new Error("the .fbx has no body with bones");
  return { mesh, holder: mesh.skeleton.bones.find((b) => !b.parent.isBone).parent, clips: scene.animations };
}

function packBody() {
  const body = readGlb(bodyPath);
  if (body.json.skins) throw new Error(`${bodyPath} already has bones; give the body without them`);
  const out = growingGlb(body);
  const nodeOf = addBones(out);
  const bind = rig.mesh.bindMatrix.clone().multiply(TO_FBX);
  const inverses = new Float32Array(rig.mesh.skeleton.boneInverses.flatMap((m) => m.clone().multiply(bind).toArray()));
  out.json.skins = [{ joints: bones.map((b) => nodeOf.get(b)), inverseBindMatrices: out.addNumbers(inverses, "MAT4", bones.length) }];
  out.json.nodes.find((n) => n.mesh !== undefined).skin = 0;
  if (steadyChin) holdChin();
  addWeights(out, body);
  out.write(outBody);
  console.log(`${outBody}: ${bones.length} bones`);
}

function packMoves() {
  const out = growingGlb();
  const nodeOf = addBones(out);
  const moves = clipArgs.map((arg) => clipOf(...arg.split("=")));
  const named = (name) => moves.find((clip) => clip.name === name);
  const [stand, stance] = [named("stand"), named("stance")];
  if (!stand || !stance) throw new Error('two of the moves must be called "stand" and "stance": his standing move and the still poses are made from them');
  const stronger = strongStand(uprightBones(), stand, stance);
  const all = [...moves.map((clip) => (clip === stand ? stronger : clip)), ...stillPoses(uprightBones(), stand)];
  out.json.animations = all.map((clip) => moveOf(out, nodeOf, clip));
  out.write(outMoves);
  console.log(`${outMoves}: ${out.json.animations.map((a) => `${a.name} (${a.channels.length} moving parts)`).join(", ")}`);
}

/** Adds the bones in their resting pose to the scene; returns each bone's node number. */
function addBones({ json }) {
  const nodeOf = new Map(bones.map((bone, i) => [bone, json.nodes.length + i]));
  const root = bones.find((b) => !nodeOf.has(b.parent));
  for (const bone of bones) {
    const children = bone.children.filter((c) => nodeOf.has(c)).map((c) => nodeOf.get(c));
    json.nodes.push({ name: bone.name, translation: bone.position.toArray(), rotation: bone.quaternion.toArray(), scale: bone.scale.toArray(), ...(children.length ? { children } : {}) });
  }
  json.scenes[0].nodes.push(json.nodes.push({ name: "Skeleton", matrix: uprightMatrix(root).toArray(), children: [nodeOf.get(root)] }) - 1);
  return nodeOf;
}

/** Stands the .fbx's bones up in the .glb's frame, in metres. */
function uprightMatrix(root) {
  return new THREE.Matrix4().makeScale(CM, CM, CM).multiply(root.parent.matrixWorld);
}

/** A copy of the bones in their resting pose, as the .glb holds them. */
function uprightBones() {
  const root = bones.find((b) => !bones.includes(b.parent));
  const body = new THREE.Group();
  body.applyMatrix4(uprightMatrix(root));
  return body.add(root.clone());
}

/**
 * Gives the head the share that other bones have in the chin and the jaw: when the head turns against the neck, a chin
 * tied to both slides against the face. The share fades out towards the throat, so the neck still bends there.
 */
function holdChin() {
  const { position, skinIndex, skinWeight } = rig.mesh.geometry.attributes;
  const head = bones.findIndex((b) => b.name === "Head");
  const [jaw, jawEnd] = ["Jaw", "JawEnd"].map((name) => bones.find((b) => b.name === name).getWorldPosition(new THREE.Vector3()));
  const slope = (jawEnd.y - jaw.y) / (jawEnd.z - jaw.z);
  const { smoothstep } = THREE.MathUtils;
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(rig.mesh.matrixWorld).sub(jaw);
    if (Math.abs(p.x) > CHIN.halfWidth) continue; // the shoulders
    const chin = smoothstep(p.z, ...CHIN.forward) * smoothstep(p.y, ...CHIN.up);
    const sides = smoothstep(p.z, ...CHIN.sidesForward) * smoothstep(p.y - slope * p.z, ...CHIN.sidesAboveJaw);
    const share = Math.max(chin, sides);
    if (share === 0) continue;
    const pulls = [0, 1, 2, 3].map((k) => ({ bone: skinIndex.getComponent(i, k), weight: skinWeight.getComponent(i, k) }));
    const next = withShare(pulls, head, share);
    for (let k = 0; k < BONES_PER_SPOT; k++) {
      skinIndex.setComponent(i, k, next[k]?.bone ?? 0);
      skinWeight.setComponent(i, k, next[k]?.weight ?? 0);
    }
  }
}

/** Moves `share` (0 to 1) of what the other bones pull over to `bone`. */
function withShare(pulls, bone, share) {
  const sum = (list) => list.reduce((total, p) => total + p.weight, 0);
  const others = pulls.filter((p) => p.bone !== bone && p.weight > 0).sort((a, b) => b.weight - a.weight).slice(0, BONES_PER_SPOT - 1);
  const own = sum(pulls.filter((p) => p.bone === bone));
  const kept = share + (1 - share) * (own / (own + sum(others)));
  return [{ bone, weight: kept }, ...others.map((p) => ({ bone: p.bone, weight: ((1 - kept) * p.weight) / sum(others) }))];
}

/** Each spot of the body takes the bones and weights of the same spot in the .fbx. */
function addWeights(out, body) {
  const { position, skinIndex, skinWeight } = rig.mesh.geometry.attributes;
  const cellOf = (p) => p.toArray().map((v) => Math.round(v / SAME_SPOT));
  const p = new THREE.Vector3();
  const spots = new Map(Array.from({ length: position.count }, (_, i) => [cellOf(p.fromBufferAttribute(position, i)).join(), i]));
  const { attributes } = out.json.meshes[0].primitives[0];
  const points = readNumbers(body, attributes.POSITION, 3);
  const count = points.length / 3;
  const joints = new Uint8Array(count * BONES_PER_SPOT);
  const weights = new Float32Array(count * BONES_PER_SPOT);
  for (let i = 0; i < count; i++) {
    const from = nearby(spots, cellOf(p.fromArray(points, i * 3).applyMatrix4(TO_FBX)));
    if (from === undefined) throw new Error(`no bones for the body's point ${i}: the two files are not the same body`);
    for (let k = 0; k < BONES_PER_SPOT; k++) {
      const weight = skinWeight.getComponent(from, k);
      weights[i * BONES_PER_SPOT + k] = weight;
      joints[i * BONES_PER_SPOT + k] = weight > 0 ? skinIndex.getComponent(from, k) : 0;
    }
  }
  attributes.JOINTS_0 = out.addNumbers(joints, "VEC4", count);
  attributes.WEIGHTS_0 = out.addNumbers(weights, "VEC4", count);
}

/** Rounding can put the same spot in the next cell, so the 27 cells round it are looked at. */
function nearby(spots, [x, y, z]) {
  for (const dx of [0, -1, 1]) for (const dy of [0, -1, 1]) for (const dz of [0, -1, 1]) {
    const found = spots.get([x + dx, y + dy, z + dz].join());
    if (found !== undefined) return found;
  }
  return undefined;
}

/** The move whose name in the .fbx ends with `id`, under its name in the game. */
function clipOf(id, name) {
  const clip = rig.clips.find((c) => c.name.endsWith(id));
  if (!clip || !name) throw new Error(`no move ${id} in the .fbx`);
  return new THREE.AnimationClip(name, clip.duration, clip.tracks);
}

function moveOf(out, nodeOf, { name, tracks }) {
  const times = new Map();
  const timesOf = (track) => {
    const key = track.times.join();
    if (!times.has(key)) times.set(key, out.addNumbers(new Float32Array(track.times), "SCALAR", track.times.length, { min: [track.times[0]], max: [track.times.at(-1)] }));
    return times.get(key);
  };
  const channels = [];
  const samplers = [];
  for (const track of tracks) {
    const [part, what] = track.name.split(".");
    const bone = bones.find((b) => b.name === part);
    if (!changes(track, (bone ?? rig.holder)[what].toArray())) continue;
    if (!bone) throw new Error(`the move ${name} moves ${part}, which is not a bone`);
    if (what === "position" && travels(track)) throw new Error(`the move ${name} travels over the ground; the game owns his position (spec 008d reading 6)`);
    const turns = what === "quaternion";
    const output = out.addNumbers(new Float32Array(track.values), turns ? "VEC4" : "VEC3", track.times.length);
    channels.push({ sampler: samplers.push({ input: timesOf(track), output, interpolation: "LINEAR" }) - 1, target: { node: nodeOf.get(bone), path: { position: "translation", quaternion: "rotation", scale: "scale" }[what] } });
  }
  return { name, channels, samplers };
}

/** False when the part keeps its resting value all through the move, so it needs no numbers in the file. */
function changes(track, rest) {
  return track.values.some((v, i) => Math.abs(v - rest[i % rest.length]) > SAME_VALUE);
}

function travels({ values }) {
  return [0, 1, 2].some((k) => Math.abs(values[k] - values[values.length - 3 + k]) > NO_TRAVEL);
}
