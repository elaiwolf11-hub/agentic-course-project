/** Spec 007c behaviour 3 and reading 11: the super menu's Space row is live and shows the feet blast's cost. */
import { describe, expect, it } from "vitest";
import { FEET_BLAST_COST } from "../src/sim/spiritConfig";
import html from "../index.html?raw";

const menu = html.slice(html.indexOf('<div id="super-menu"'), html.indexOf('<div id="run-over"'));
const feetRow = menu.slice(menu.indexOf('title="Ctrl + Space"') - 80, menu.indexOf("Feet blast") + 120);

describe("super menu feet blast row", () => {
  it("is not greyed and does not say soon", () => {
    expect(feetRow).toContain('class="super-row pill"');
    expect(feetRow).not.toContain("soon");
  });

  it("shows the feet blast's cost in the ki-blue cost style", () => {
    expect(feetRow).toContain(`<span class="super-cost">${FEET_BLAST_COST}</span>`);
  });
});
