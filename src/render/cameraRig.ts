import * as THREE from "three";

const SENSITIVITY = 0.0025;
const MIN_PITCH = -0.15;
const MAX_PITCH = 1.3;
const START_PITCH = 0.35;
const CAMERA_DISTANCE = 6;
const LOOK_AT_HEIGHT = 1.2;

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

  follow(target: THREE.Vector3): void {
    const horizontal = Math.cos(this.pitch) * CAMERA_DISTANCE;
    this.camera.position.set(
      target.x + Math.sin(this.yaw) * horizontal,
      target.y + Math.sin(this.pitch) * CAMERA_DISTANCE + LOOK_AT_HEIGHT,
      target.z + Math.cos(this.yaw) * horizontal,
    );
    this.camera.lookAt(target.x, target.y + LOOK_AT_HEIGHT, target.z);
  }
}
