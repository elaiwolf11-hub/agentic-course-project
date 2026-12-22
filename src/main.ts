import * as THREE from "three";
import { browserStorage, loadBestTime, saveBestIfChanged } from "./render/bestTimeStore";
import { CameraRig } from "./render/cameraRig";
import { CombatControls } from "./render/combatControls";
import { CombatView } from "./render/combatView";
import { CourseHud } from "./render/courseHud";
import { DebugPanel } from "./render/debugPanel";
import type { CharacterFigure } from "./render/figure";
import { behindLoadingScreen } from "./render/loadingScreen";
import { loadRodinModel, modelInPlaceOf, showsRodinModel } from "./render/modelFigure";
import { StickmanFigure } from "./render/stickmanFigure";
import { moveDebugLine } from "./sim/characterMove";
import { STICKMAN_FIGURE } from "./sim/figureSpec";
import { turnTowards } from "./render/flightMotion";
import { flightPoseTarget, lookOfFlight, nextTilt } from "./render/flightPose";
import { FpsCounter } from "./render/fpsCounter";
import { FullscreenLock, type KeyboardLock } from "./render/fullscreenLock";
import { KeyboardInput } from "./render/keyboardInput";
import { KiKeys } from "./render/kiKeys";
import { KiView } from "./render/kiView";
import { lockMouse } from "./render/mouseLock";
import { createStageScene } from "./render/stageScene";
import { characterDebugLine, chooseCharacter } from "./sim/characters";
import { spiritDebugLines } from "./sim/spiritReadout";
import { stunDebugLines } from "./sim/stunReadout";
import { kiDebugLines } from "./sim/spiritKi";
import { Combat, type Aim } from "./sim/combat";
import { combatDebugLines, ninjaDebugLines } from "./sim/combatReadout";
import { FIXED_DT, MOVING_SPEED } from "./sim/config";
import { advanceCourse, initialCourseProgress } from "./sim/course";
import { NO_INPUT } from "./sim/input";
import { createDebugHooks, debugHookLines, debugHooksEnabled, loadingDebugHooks, type DebugHooks } from "./sim/debugHooks";
import { flightDebugLine } from "./sim/flight";
import { createSimulation, type Vec3 } from "./sim/simulation";
import type { CameraView } from "./sim/sight";

declare global {
  interface Window {
    /** Spec 007a-4: only with `?debug=1`. */
    debugHooks?: DebugHooks;
  }
}

const MAX_FRAME_SECONDS = 0.1; // avoids a long catch-up after the tab was in the background
const FIELD_OF_VIEW = 70;

/** The camera's line of sight through the crosshair (the centre of the screen). */
function readAim(camera: THREE.Camera): Aim {
  const d = camera.getWorldDirection(new THREE.Vector3());
  const o = camera.position;
  return { origin: { x: o.x, y: o.y, z: o.z }, direction: { x: d.x, y: d.y, z: d.z } };
}

/** What the camera shows, for the Ninja's "seen" test (spec 006 item 7): the real screen shape. */
function readView(camera: THREE.PerspectiveCamera): CameraView {
  const aim = readAim(camera);
  return { origin: aim.origin, forward: aim.direction, halfFovY: THREE.MathUtils.degToRad(camera.fov / 2), aspect: camera.aspect };
}

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} element in index.html`);
  return element as T;
}

/** Spec 008b reading 8: the model, or null with the "try again" screen showing. */
function loadModel(scene: THREE.Scene, stickman: StickmanFigure, renderer: THREE.WebGLRenderer): Promise<CharacterFigure | null> {
  requireElement("model-retry").addEventListener("click", () => window.location.reload());
  const parts = { screen: requireElement("model-loading"), sign: requireElement("model-loading-sign"), failed: requireElement("model-failed") };
  return behindLoadingScreen(parts, () =>
    modelInPlaceOf(scene, stickman, (progress, cancelled) => loadRodinModel(renderer, progress, cancelled)),
  );
}

async function main(): Promise<void> {
  const characterChoice = chooseCharacter(window.location.search); // spec 007a-0, read once at load
  const debugOn = debugHooksEnabled(window.location.search); // spec 007a-4, read once at load
  if (debugOn) window.debugHooks = loadingDebugHooks(); // answers "still loading" until the game is set up
  const canvas = requireElement<HTMLCanvasElement>("app");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; // spec 006 item 5
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 500);
  const { scene, character } = createStageScene();
  const stickman = new StickmanFigure(character, STICKMAN_FIGURE); // spec 008a: Spirit Warrior is drawn through the figure interface
  const figure = showsRodinModel(window.location.search, characterChoice) ? await loadModel(scene, stickman, renderer) : stickman; // spec 008b
  if (!figure) return; // the game never starts without the chosen character (spec 008b behaviour 4)
  const rig = new CameraRig(camera);
  const keyboard = new KeyboardInput(window, () => document.pointerLockElement === canvas);
  const fps = new FpsCounter(requireElement("fps"));
  const debugPanel = new DebugPanel(requireElement("debug"), window);
  const { jumpHeight, runSpeed, flight } = characterChoice.kit;
  const sim = await createSimulation({ jumpHeight, runSpeed, flight }); // spec 007a behaviour 3; spec 014: Flight comes with the kit
  const courseHud = new CourseHud(requireElement("timer"), requireElement("best-time"));
  let course = initialCourseProgress(loadBestTime(browserStorage));
  const combat = new Combat(sim, { withNinja: true, moves: characterChoice.kit.moves, figure: figure.spec }); // spec 008a: launches leave from the figure's hand point
  const controls = new CombatControls(canvas, window);
  // Spec 007b (DRAFT): Q, C and Ctrl, and the ki on screen; only Spirit Warrior has ki.
  const kiKeys = new KiKeys(window);
  const hasKi = combat.ki !== null;
  document.body.classList.toggle("has-ki", hasKi);
  const kiView = new KiView(scene, hasKi ? {
    bar: requireElement("ki-bar"),
    fill: requireElement("ki-fill"),
    text: requireElement("ki-text"),
    superMenu: requireElement("super-menu"),
    hint: requireElement("hint"),
  } : null);
  const view = new CombatView(scene, figure, {
    health: {
      name: requireElement("health-name"),
      fill: requireElement("health-fill"),
      trail: requireElement("health-trail"),
      text: requireElement("health-text"),
    },
    runOver: requireElement("run-over"),
    spawnPaused: requireElement("spawn-paused"),
    ninjaSpawnPaused: requireElement("ninja-spawn-paused"),
  }, characterChoice.name);

  const resize = (): void => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", resize);
  resize();

  // Spec 007a-0 behaviour 3: the capture click also asks for fullscreen and the Keyboard Lock (mouse first,
  // while the click still counts as a user gesture). When the mouse is freed, fullscreen ends too.
  const keyboardLock = (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard;
  const screenLock = new FullscreenLock(document, document.documentElement, keyboardLock);
  canvas.addEventListener("click", () => {
    const wasMouseCaptured = document.pointerLockElement === canvas;
    void lockMouse(canvas);
    void screenLock.onGameClick(wasMouseCaptured);
  });
  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement !== canvas) screenLock.onMouseFreed();
  });
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas) rig.look(event.movementX, event.movementY);
  });

  let accumulator = 0;
  let last = performance.now();
  let previous = sim.state.position;
  let previousBrute = combat.brute?.position ?? null;
  let previousNinja = combat.ninja?.position ?? null;
  let heading = 0;
  let tilt = 0; // spec 007d: the flying pose, radians forward from upright
  let beamDirection: Vec3 | null = null;

  if (debugOn) {
    window.debugHooks = createDebugHooks({
      sim,
      combat,
      yaw: () => rig.yaw,
      setAim: (yaw, pitch) => rig.setAim(yaw, pitch),
      placed: () => {
        // Draw placed bodies at their new spot at once, not sliding there from the old one.
        previous = sim.state.position;
        previousBrute = combat.brute?.position ?? null;
        previousNinja = combat.ninja?.position ?? null;
      },
    });
  }

  const loadingScreen = requireElement("model-loading");
  const frame = (now: number): void => {
    requestAnimationFrame(frame);
    const frameSeconds = Math.min((now - last) / 1000, MAX_FRAME_SECONDS);
    accumulator += frameSeconds;
    last = now;

    while (accumulator >= FIXED_DT) {
      previous = sim.state.position;
      previousBrute = combat.brute?.position ?? null;
      previousNinja = combat.ninja?.position ?? null;
      const move = keyboard.read(rig.yaw, rig.lookPitch); // always read, so keys pressed during Run over don't fire after it
      const actions = { ...controls.read(rig.yaw, rig.aimFrom(sim)), ...kiKeys.read(), view: readView(camera) };
      sim.step(combat.runOver ? { ...NO_INPUT, yaw: rig.yaw } : combat.beforeStep(move, actions), FIXED_DT);
      const events = combat.step(actions, FIXED_DT);
      view.onEvents(events, combat.brute?.position ?? null);
      if (events.wave) kiView.showWave(events.wave);
      kiView.showFeetBeam(events.feetBeam ?? null);
      beamDirection = events.feetBeam?.direction ?? null;
      if (events.kiBlastBurstAt) kiView.showBurst(events.kiBlastBurstAt);
      if (events.bodyHitAt) kiView.showClash(events.bodyHitAt);
      if (events.beamBrokenAt) kiView.showClash(events.beamBrokenAt);
      if (events.bruteSpawned) previousBrute = null; // a new Brute: don't draw it sliding from the old one's spot
      if (events.ninjaSpawned) previousNinja = null;
      if (events.respawned) {
        previous = sim.state.position;
        course = initialCourseProgress(course.timer.best);
      }
      const next = advanceCourse(course, sim.state, FIXED_DT);
      saveBestIfChanged(browserStorage, course.timer.best, next.timer.best);
      course = next;
      accumulator -= FIXED_DT;
    }

    // Draw between the last two simulation states so motion stays smooth on any display rate.
    const alpha = accumulator / FIXED_DT;
    const current = sim.state.position;
    const centre = {
      x: previous.x + (current.x - previous.x) * alpha,
      y: previous.y + (current.y - previous.y) * alpha,
      z: previous.z + (current.z - previous.z) * alpha,
    };
    const { x: vx, z: vz } = sim.state.velocity;
    const speed = Math.hypot(vx, vz);
    if (view.facingAim || combat.strikeAims) heading = rig.yaw;
    else if (speed > MOVING_SPEED) {
      // Slower, he keeps his last facing. In Flight he swings round to the way he goes (spec 014).
      const wayHeGoes = Math.atan2(-vx, -vz);
      heading = sim.state.inFlight && !beamDirection ? turnTowards(heading, wayHeGoes, frameSeconds) : wayHeGoes;
    }
    const lean = flightPoseTarget(beamDirection, figure.leansInFlight ? "off" : lookOfFlight(sim.state, speed));
    tilt = nextTilt(tilt, lean.target, frameSeconds, lean.rate);
    figure.place(centre, heading, tilt); // spec 007d: the flying pose leans the figure forward along the flight

    rig.follow(sim, figure.root.position);
    const { grounded, velocity, jumps, airJumps, inFlight, flightFast } = sim.state;
    const flying = inFlight ? { velocity, fast: flightFast } : null;
    figure.show(combat.move, speed, frameSeconds, { grounded, climb: velocity.y, jumps, airJumps, hits: combat.hitsTaken, flight: flying }); // after the camera follows, as in 007d (the pinned squash lowers the figure)
    kiView.drawFeetBeam(figure.feetBeamStart());
    const shake = view.draw(combat, previousBrute, alpha, camera, frameSeconds, sim.state.pinned, previousNinja);
    kiView.draw(combat.ki, combat.kiBlasts, kiKeys.superMenuOpen, frameSeconds);
    camera.position.add(shake);
    renderer.render(scene, camera);
    loadingScreen.hidden = true; // spec 008b V2: gone together with the first picture of the game
    camera.position.sub(shake); // the aim ray uses the steady camera
    courseHud.render(course.timer);
    fps.tick(now);
    debugPanel.tick(now, sim.state, rig.yaw, () => [
      ...combatDebugLines(combat.health, combat.brute, combat.spawnPaused, sim.state.pinned),
      ...ninjaDebugLines(combat.ninja, combat.ninjaSpawnPaused),
      characterDebugLine(characterChoice), // spec 007a-0 lines go last, so earlier lines keep their places
      ...screenLock.debugLines(),
      ...spiritDebugLines(combat.comboCount, combat.brute, combat.ninja), // spec 007a
      ...stunDebugLines(combat.brute, combat.ninja), // spec 007a-2 reading 3
      ...(combat.ki ? kiDebugLines(combat.ki, kiKeys.superMenuOpen) : []), // spec 007b: before the ?debug=1 lines
      ...(flight ? [flightDebugLine(sim.state)] : []), // spec 014: only a Character that can fly; before the ?debug=1 lines
      ...(debugOn ? [moveDebugLine(combat.move)] : []), // spec 008a reading 3: just above the three ?debug=1 hook lines
      ...(debugOn ? debugHookLines(combat.bruteHeld, combat.ninjaHeld) : []), // spec 007a-4 reading 6: the last three
    ]);
  };
  requestAnimationFrame(frame);
}

main().catch((error: unknown) => {
  console.error("Failed to start the game", error);
  document.body.textContent = "The game failed to start. See the browser console for details.";
});
