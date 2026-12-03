import * as THREE from "three";
import {
  BODY_HEIGHT,
  OBSTACLES,
  PILLARS,
  STAGE_HALF_SIZE,
  STAGE_SIZE,
  WALL_HEIGHT,
  SUN_DIRECTION,
  WALL_THICKNESS,
} from "../sim/config";
import { COURSE_PLATES, COURSE_PLATFORMS, PLATE_SIZE } from "../sim/course";
import type { PlateKind } from "../sim/courseTimer";
import { createStickman, type Stickman } from "./stickman";

const SKY_COLOR = 0x9ec5e8;
const GROUND_COLOR = 0x5d7a4a;
const WALL_COLOR = 0x6b6f78;
const OBSTACLE_COLOR = 0xb08a5a;
const CHARACTER_COLOR = 0xd9483b;
const COURSE_COLOR = 0x7f8fa6;
const PILLAR_COLOR = 0x8a8f99;
/** Spec 006 item 5: the sun's shadow covers the whole Stage. */
const SUN_DISTANCE = 120;
const SHADOW_HALF_SPAN = 80;
const SHADOW_MAP_SIZE = 2048;
const PLATE_COLORS: Readonly<Record<PlateKind, number>> = {
  start: 0x3fbf5f,
  finish: 0xf2c230,
  resetRecord: 0xd94848,
};
/** Plates are flat pads drawn just above the surface they lie on (they have no collider). */
const PLATE_THICKNESS = 0.04;

export interface StageScene {
  readonly scene: THREE.Scene;
  /** The placeholder Character (a stickman); its group's origin is the body's centre. */
  readonly character: Stickman;
}

/** A solid block of the Stage: it casts shadow and shows shadow on its top and sides. */
function box(width: number, height: number, depth: number, color: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ color }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** The sun (spec 006 item 5): it shines from SUN_DIRECTION and casts the shadows the Ninja hides in. */
function addSun(scene: THREE.Scene): void {
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(SUN_DIRECTION.x * SUN_DISTANCE, SUN_DIRECTION.y * SUN_DISTANCE, SUN_DIRECTION.z * SUN_DISTANCE);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  const cam = sun.shadow.camera;
  cam.left = -SHADOW_HALF_SPAN;
  cam.right = SHADOW_HALF_SPAN;
  cam.top = SHADOW_HALF_SPAN;
  cam.bottom = -SHADOW_HALF_SPAN;
  cam.near = 1;
  cam.far = SUN_DISTANCE * 2;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
}

function addWalls(scene: THREE.Scene): void {
  const span = STAGE_SIZE + 2 * WALL_THICKNESS;
  const offset = STAGE_HALF_SIZE + WALL_THICKNESS / 2;
  const sides: ReadonlyArray<readonly [number, number, number, number]> = [
    [offset, 0, WALL_THICKNESS, span],
    [-offset, 0, WALL_THICKNESS, span],
    [0, offset, span, WALL_THICKNESS],
    [0, -offset, span, WALL_THICKNESS],
  ];
  for (const [x, z, width, depth] of sides) {
    const wall = box(width, WALL_HEIGHT, depth, WALL_COLOR);
    wall.position.set(x, WALL_HEIGHT / 2, z);
    scene.add(wall);
  }
}

/** The Test Course (spec 003): its platforms and the three Pressure Plates. */
function addCourse(scene: THREE.Scene): void {
  for (const o of COURSE_PLATFORMS) {
    const mesh = box(o.width, o.height, o.depth, COURSE_COLOR);
    mesh.position.set(o.x, o.height / 2, o.z);
    scene.add(mesh);
  }
  for (const p of COURSE_PLATES) {
    const plate = box(PLATE_SIZE, PLATE_THICKNESS, PLATE_SIZE, PLATE_COLORS[p.kind]);
    plate.position.set(p.x, p.surface + PLATE_THICKNESS / 2, p.z);
    scene.add(plate);
  }
}

/** Draws the Stage (ground, edge walls, obstacles, the Test Course) and a placeholder Character. */
export function createStageScene(): StageScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY_COLOR);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(STAGE_SIZE, STAGE_SIZE),
    new THREE.MeshStandardMaterial({ color: GROUND_COLOR }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground, new THREE.GridHelper(STAGE_SIZE, STAGE_SIZE / 5, 0x000000, 0x3b4f2f));

  addWalls(scene);
  for (const o of OBSTACLES) {
    const mesh = box(o.width, o.height, o.depth, OBSTACLE_COLOR);
    mesh.position.set(o.x, o.height / 2, o.z);
    scene.add(mesh);
  }
  for (const p of PILLARS) {
    const mesh = box(p.width, p.height, p.depth, PILLAR_COLOR);
    mesh.position.set(p.x, p.height / 2, p.z);
    scene.add(mesh);
  }
  addCourse(scene);

  const character = createStickman(BODY_HEIGHT, CHARACTER_COLOR);
  character.group.traverse((o) => {
    o.castShadow = true;
  });
  scene.add(character.group);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.2));
  addSun(scene);

  return { scene, character };
}
