import * as THREE from "three";
import { CameraRig } from "./render/cameraRig";
import { DebugPanel } from "./render/debugPanel";
import { FpsCounter } from "./render/fpsCounter";
import { KeyboardInput } from "./render/keyboardInput";
import { lockMouse } from "./render/mouseLock";
import { createStageScene } from "./render/stageScene";
import { FIXED_DT } from "./sim/config";
import { createSimulation } from "./sim/simulation";

const MAX_FRAME_SECONDS = 0.1; // avoids a long catch-up after the tab was in the background
const FIELD_OF_VIEW = 70;
const MIN_TURN_SPEED = 0.5; // below this speed the Character keeps its last facing

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} element in index.html`);
  return element as T;
}

async function main(): Promise<void> {
  const canvas = requireElement<HTMLCanvasElement>("app");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 500);
  const { scene, character } = createStageScene();
  const rig = new CameraRig(camera);
  const keyboard = new KeyboardInput(window);
  const fps = new FpsCounter(requireElement("fps"));
  const debugPanel = new DebugPanel(requireElement("debug"), window);
  const sim = await createSimulation();

  const resize = (): void => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", resize);
  resize();

  canvas.addEventListener("click", () => void lockMouse(canvas));
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas) rig.look(event.movementX, event.movementY);
  });

  let accumulator = 0;
  let last = performance.now();
  let previous = sim.state.position;
  let heading = 0;

  const frame = (now: number): void => {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME_SECONDS);
    last = now;

    while (accumulator >= FIXED_DT) {
      previous = sim.state.position;
      sim.step(keyboard.read(rig.yaw), FIXED_DT);
      accumulator -= FIXED_DT;
    }

    // Draw between the last two simulation states so motion stays smooth on any display rate.
    const alpha = accumulator / FIXED_DT;
    const current = sim.state.position;
    character.position.set(
      previous.x + (current.x - previous.x) * alpha,
      previous.y + (current.y - previous.y) * alpha,
      previous.z + (current.z - previous.z) * alpha,
    );
    const { x: vx, z: vz } = sim.state.velocity;
    if (Math.hypot(vx, vz) > MIN_TURN_SPEED) heading = Math.atan2(-vx, -vz);
    character.rotation.y = heading;

    rig.follow(sim, character.position);
    renderer.render(scene, camera);
    fps.tick(now);
    debugPanel.tick(now, sim.state, rig.yaw);
  };
  requestAnimationFrame(frame);
}

main().catch((error: unknown) => {
  console.error("Failed to start the game", error);
  document.body.textContent = "The game failed to start. See the browser console for details.";
});
