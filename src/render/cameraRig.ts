import * as THREE from "three";
import { CAMERA_MAX_PITCH, CAMERA_MIN_PITCH, placeCamera, type Vec3 } from "../sim/camera";
import type { Simulation } from "../sim/simulation";

const SENSITIVITY = 0.0025;
const START_PITCH = 0.35;

/** Third-person camera behind and above the Character. The mouse sets yaw and pitch. */
export class CameraRig {
  yaw = 0;
  private pitch = START_PITCH;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  /** How far the camera looks down, in radians (negative looks up). Flight follows it (spec 014). */
  get lookPitch(): number {
    return this.pitch;
  }

  /** Mouse moved right turns the camera right (yaw goes down); mouse moved up looks up (camera goes lower). */
  look(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * SENSITIVITY;
    this.pitch = Math.min(CAMERA_MAX_PITCH, Math.max(CAMERA_MIN_PITCH, this.pitch - deltaY * SENSITIVITY));
  }

  /** Spec 007a-4: the debug hook `aim` sets the yaw and pitch (radians, the pitch already inside the limits). */
  setAim(yaw: number, pitch: number): void {
    this.yaw = yaw;
    this.pitch = Math.min(CAMERA_MAX_PITCH, Math.max(CAMERA_MIN_PITCH, pitch));
  }

  /**
   * The line of sight through the crosshair from where the camera stands for the Character's position now, so the
   * aim does not depend on how often the screen is drawn (a slow frame rate left it behind a fast-moving Character).
   */
  aimFrom(sim: Simulation): { origin: Vec3; direction: Vec3 } {
    const { position, lookAt } = placeCamera(sim, this.yaw, this.pitch);
    const d = { x: lookAt.x - position.x, y: lookAt.y - position.y, z: lookAt.z - position.z };
    const length = Math.hypot(d.x, d.y, d.z);
    return { origin: position, direction: { x: d.x / length, y: d.y / length, z: d.z / length } };
  }

  /** Puts the camera behind the drawn Character, closer when a wall or obstacle is in the way. */
  follow(sim: Simulation, target: THREE.Vector3): void {
    const { position, lookAt } = placeCamera(sim, this.yaw, this.pitch, target);
    this.camera.position.set(position.x, position.y, position.z);
    this.camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
  }
}
