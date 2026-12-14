import { build, type Rolldown } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

/** Where the game stands online: in a folder of the site, not at its root. */
const ONLINE = "https://example.test/agentic-course-project/";
const BUILD_TIMEOUT_MS = 60_000;

describe("spec 009 criterion 1: the built game works from a folder of a site", () => {
  let files: Map<string, string>;

  beforeAll(async () => {
    const result = (await build({ logLevel: "silent", build: { write: false } })) as Rolldown.RolldownOutput;
    files = new Map(result.output.map((file) => [file.fileName, String(file.type === "chunk" ? file.code : file.source)]));
  }, BUILD_TIMEOUT_MS);

  it("the page asks for its code inside the folder, and the code is there", () => {
    const page = files.get("index.html") ?? "";
    const asked = [...page.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(asked.length).toBeGreaterThan(0);
    for (const address of asked) {
      const { href } = new URL(address, ONLINE);
      expect(href.startsWith(ONLINE), `${address} is outside the folder`).toBe(true);
      expect([...files.keys()]).toContain(href.slice(ONLINE.length));
    }
  });

  it("the code asks for no file at the root of the site", () => {
    const scripts = [...files].filter(([name]) => name.endsWith(".js"));
    expect(scripts.length).toBeGreaterThan(0);
    for (const [name, code] of scripts) {
      expect(code.match(/["'`]\/(?:assets|models)\/[^"'`]*/g), name).toBeNull();
    }
  });
});
