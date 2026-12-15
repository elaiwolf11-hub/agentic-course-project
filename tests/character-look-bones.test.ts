/** Spec 008d behaviour 2: the line of 008c goes along with a body that has bones. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { isOutline, wearCharacterLook } from "../src/render/characterLook";
import { ModelFigure } from "../src/render/modelFigure";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";

function lineOf(body: THREE.SkinnedMesh): THREE.SkinnedMesh {
  const line = body.children.find(isOutline);
  if (!(line instanceof THREE.SkinnedMesh)) throw new Error("the body has no line that bends");
  return line;
}

describe("spec 008d behaviour 2: his look bends with him", () => {
  it("every point of the line lies on the same point of the body when a bone turns", () => {
    const { model, body, upper } = barWithBones();
    wearCharacterLook(model);
    const line = lineOf(body);
    const tipAt = (): THREE.Vector3 => {
      model.updateMatrixWorld(true);
      return body.localToWorld(body.getVertexPosition(0, new THREE.Vector3()));
    };
    const before = tipAt();
    upper.rotation.z = Math.PI / 2;
    expect(tipAt().distanceTo(before)).toBeGreaterThan(0.5); // the pose did change
    for (let i = 0; i < body.geometry.getAttribute("position").count; i++) {
      const onBody = body.localToWorld(body.getVertexPosition(i, new THREE.Vector3()));
      const onLine = line.localToWorld(line.getVertexPosition(i, new THREE.Vector3()));
      expect(onLine.distanceTo(onBody)).toBeLessThan(1e-6);
    }
  });

  it("the line's own drawing step knows the bones, and turns its outward direction with them", () => {
    const { model, body } = barWithBones();
    wearCharacterLook(model);
    const { vertexShader } = lineOf(body).material as THREE.ShaderMaterial;
    for (const part of ["skinning_pars_vertex", "skinbase_vertex", "skinnormal_vertex", "skinning_vertex"]) expect(vertexShader).toContain(`#include <${part}>`);
  });

  it("body and line are drawn in every pose, also one that leaves the size he was loaded in", () => {
    const { model, body } = barWithBones();
    wearCharacterLook(model);
    new ModelFigure(model, STICKMAN_FIGURE);
    expect([body.frustumCulled, lineOf(body).frustumCulled]).toEqual([false, false]);
  });

  it("only the body casts a shadow, not its line (008c reading 8)", () => {
    const { model, body } = barWithBones();
    wearCharacterLook(model);
    new ModelFigure(model, STICKMAN_FIGURE);
    expect([body.castShadow, lineOf(body).castShadow]).toEqual([true, false]);
  });
});
