import * as THREE from "three";
import { placeCamera } from "../sim/camera";
import type { Simulation } from "../sim/simulation";

const SENSITIVITY = 0.0025;
const MIN_PITCH = -0.15;
const MAX_PITCH = 1.3;
const START_PITCH = 0.35;

/** Third-person camera behind and above the Character. The mouse sets yaw and pitch. */
export class CameraRig {
  yaw = 0;
  private pitch = START_PITCH;

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  /** Mouse moved right turns the camera right (yaw goes down); mouse moved up looks up (camera goes lower). */
  look(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX * SENSITIVITY;
    this.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, this.pitch - deltaY * SENSITIVITY));
  }

  /** Puts the camera behind the drawn Character, closer when a wall or obstacle is in the way. */
  follow(sim: Simulation, target: THREE.Vector3): void {
    const { position, lookAt } = placeCamera(sim, this.yaw, this.pitch, target);
    this.camera.position.set(position.x, position.y, position.z);
    this.camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
  }
}
