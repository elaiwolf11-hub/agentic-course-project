import * as THREE from "three";
import {
  BODY_HEIGHT,
  CAPSULE_HALF_SEGMENT,
  CHARACTER_RADIUS,
  OBSTACLES,
  STAGE_HALF_SIZE,
  STAGE_SIZE,
  WALL_HEIGHT,
  WALL_THICKNESS,
} from "../sim/config";
import { COURSE_PLATES, COURSE_PLATFORMS, PLATE_SIZE } from "../sim/course";
import type { PlateKind } from "../sim/courseTimer";

const SKY_COLOR = 0x9ec5e8;
const GROUND_COLOR = 0x5d7a4a;
const WALL_COLOR = 0x6b6f78;
const OBSTACLE_COLOR = 0xb08a5a;
const CHARACTER_COLOR = 0xd9483b;
const COURSE_COLOR = 0x7f8fa6;
const PLATE_COLORS: Readonly<Record<PlateKind, number>> = {
  start: 0x3fbf5f,
  finish: 0xf2c230,
  resetRecord: 0xd94848,
};
/** Plates are flat pads drawn just above the surface they lie on (they have no collider). */
const PLATE_THICKNESS = 0.04;

export interface StageScene {
  readonly scene: THREE.Scene;
  /** Group holding the placeholder Character; its origin is the capsule centre. */
  readonly character: THREE.Group;
}

function box(width: number, height: number, depth: number, color: number): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ color }));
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

function createCharacter(): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(CHARACTER_RADIUS, 2 * CAPSULE_HALF_SEGMENT, 8, 16),
    new THREE.MeshStandardMaterial({ color: CHARACTER_COLOR }),
  );
  const nose = box(0.2, 0.2, 0.3, 0xffffff); // shows which way the Character faces (-z)
  nose.position.set(0, BODY_HEIGHT / 2 - CHARACTER_RADIUS - 0.2, -CHARACTER_RADIUS);
  group.add(body, nose);
  return group;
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
  scene.add(ground, new THREE.GridHelper(STAGE_SIZE, STAGE_SIZE / 5, 0x000000, 0x3b4f2f));

  addWalls(scene);
  for (const o of OBSTACLES) {
    const mesh = box(o.width, o.height, o.depth, OBSTACLE_COLOR);
    mesh.position.set(o.x, o.height / 2, o.z);
    scene.add(mesh);
  }
  addCourse(scene);

  const character = createCharacter();
  scene.add(character);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(30, 60, 20);
  scene.add(sun);

  return { scene, character };
}
