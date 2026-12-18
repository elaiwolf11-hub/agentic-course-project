/**
 * Spec 008c: the drawn look, as one shared piece: soft light and a thin dark line. A character model turns it on for
 * itself by calling `wearCharacterLook`; nothing in the scene gets it by itself. On a body with bones it bends with them (008d).
 */
import * as THREE from "three";

/** Change the look here; nothing else repeats these numbers. */
export const CHARACTER_LOOK = {
  /** Brightness on the side away from the sun and on the side that faces it, of 255. */
  shadow: 90,
  lit: 255,
  /** Where the fade between them begins and ends: 0 is straight away from the sun, 1 is straight at it. */
  fadeFrom: 0.25,
  fadeTo: 0.85,
  /** How many brightness steps the fade has: many for soft light, 3 for hard drawn steps. */
  fadeSteps: 128,
  /** Thickness of the line as a part of half the picture, so it is the same on the screen at any distance. */
  lineThickness: 0.002,
  lineColour: 0x000000,
  /** Metres the line lies behind the body, so tiny folds (an eyelid) draw no stray lines and an arm's edge still does. */
  lineBehind: 0.004,
} as const;

/**
 * Moves every point outwards on the screen by the line's thickness (the formula of three.js's OutlineEffect), then
 * a little deeper along the same line of sight. The `skin` parts are three.js's own and do nothing without bones.
 */
const LINE_VERTEX = `
uniform float thickness;
uniform float behind;
#include <skinning_pars_vertex>
void main() {
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 seen = modelViewMatrix * vec4(transformed, 1.0);
  vec4 onBody = projectionMatrix * seen;
  vec4 inside = projectionMatrix * modelViewMatrix * vec4(transformed - normalize(objectNormal), 1.0);
  gl_Position = onBody + normalize(onBody - inside) * thickness * onBody.w;
  vec4 deeper = projectionMatrix * (seen + vec4(normalize(seen.xyz) * behind, 0.0));
  gl_Position.z = deeper.z / deeper.w * gl_Position.w;
}`;
const LINE_FRAGMENT = `
uniform vec3 colour;
void main() {
  gl_FragColor = vec4(colour, 1.0);
  #include <colorspace_fragment>
}`;

/** The line round one mesh: a slightly bigger dark copy of it, of which only the inside is drawn. */
export class OutlineShell extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {}

/** The same line round a body with bones: it hangs on the body's own bones, so it bends with them. */
class BendingOutlineShell extends THREE.SkinnedMesh<THREE.BufferGeometry, THREE.ShaderMaterial> {}

export function isOutline(part: THREE.Object3D): boolean {
  return part instanceof OutlineShell || part instanceof BendingOutlineShell;
}

/** Every figure casts a ground shadow (spec 006a item 4); its line does not (spec 008c reading 8). One rule for every figure. */
export function castFigureShadow(figure: THREE.Object3D): void {
  figure.traverse((part) => {
    part.castShadow = !isOutline(part);
  });
}

function lineRound(body: THREE.Mesh, line: THREE.ShaderMaterial): OutlineShell | BendingOutlineShell {
  const shell = closedShell(body.geometry);
  if (!(body instanceof THREE.SkinnedMesh)) return new OutlineShell(shell, line);
  for (const name of ["skinIndex", "skinWeight"]) shell.setAttribute(name, body.geometry.getAttribute(name));
  const bending = new BendingOutlineShell(shell, line);
  bending.bind(body.skeleton, body.bindMatrix);
  return bending;
}

/** Turns the look on for one character model and returns that model. Its shape and colours stay as they are. */
export function wearCharacterLook(model: THREE.Object3D): THREE.Object3D {
  const meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
  model.traverse((o) => void (o instanceof THREE.Mesh && meshes.push(o)));
  const fade = lightFade();
  const line = new THREE.ShaderMaterial({
    vertexShader: LINE_VERTEX,
    fragmentShader: LINE_FRAGMENT,
    uniforms: {
      thickness: { value: CHARACTER_LOOK.lineThickness },
      behind: { value: CHARACTER_LOOK.lineBehind },
      colour: { value: new THREE.Color(CHARACTER_LOOK.lineColour) },
    },
    side: THREE.BackSide,
  });
  for (const mesh of meshes) {
    const { color, map, side } = mesh.material;
    (mesh as THREE.Mesh).material = new THREE.MeshToonMaterial({ color, map, side, gradientMap: fade });
    mesh.add(lineRound(mesh, line));
  }
  return model;
}

/** The brightness for every angle to the sun, from straight away to straight at it. */
function lightFade(): THREE.DataTexture {
  const { shadow, lit, fadeFrom, fadeTo, fadeSteps } = CHARACTER_LOOK;
  const steps = Uint8Array.from({ length: fadeSteps }, (_, i) => {
    const part = THREE.MathUtils.clamp((i / (fadeSteps - 1) - fadeFrom) / (fadeTo - fadeFrom), 0, 1);
    return Math.round(shadow + (lit - shadow) * part);
  });
  const fade = new THREE.DataTexture(steps, fadeSteps, 1, THREE.RedFormat);
  fade.needsUpdate = true;
  return fade;
}

/**
 * The same body, with one outward direction for every spot. A model file often splits a spot into several points with
 * different directions; a line made from those has gaps.
 */
function closedShell(body: THREE.BufferGeometry): THREE.BufferGeometry {
  const position = body.getAttribute("position");
  const corners = body.index ? Array.from(body.index.array) : Array.from({ length: position.count }, (_, i) => i);
  const points = Array.from({ length: position.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(position, i));
  const spots = new Map<string, THREE.Vector3>();
  const outwards = points.map((p) => {
    const key = p.toArray().join();
    const sum = spots.get(key) ?? new THREE.Vector3();
    spots.set(key, sum);
    return sum;
  });
  for (let t = 0; t < corners.length; t += 3) {
    const triangle = corners.slice(t, t + 3);
    const [a, b, c] = triangle.map((i) => points[i]!) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    const facing = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    triangle.forEach((i, k) => {
      const toNext = points[triangle[(k + 1) % 3]!]!.clone().sub(points[i]!);
      const toLast = points[triangle[(k + 2) % 3]!]!.clone().sub(points[i]!);
      outwards[i]!.addScaledVector(facing, toNext.angleTo(toLast)); // a wide corner counts more, however it was cut up
    });
  }
  spots.forEach((sum) => sum.normalize());
  const shell = new THREE.BufferGeometry().setIndex(body.index).setAttribute("position", position);
  return shell.setAttribute("normal", new THREE.Float32BufferAttribute(outwards.flatMap((n) => n.toArray()), 3));
}
