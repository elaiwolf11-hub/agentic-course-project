import { build, type Rolldown } from "vite";
import { beforeAll, describe, expect, it } from "vitest";
import workflow from "../.github/workflows/publish.yml?raw";

/** Where the game stands online: in a folder of the site, not at its root. */
const ONLINE = "https://example.test/agentic-course-project/";
const BUILD_TIMEOUT_MS = 60_000;
/** Files Vite copies from `public/` into the built game as they are; the build output does not list them (spec 010, the user's OK 2026-12-16). */
const PUBLIC_FILES = Object.keys(import.meta.glob("../public/**/*")).map((path) => path.slice("../public/".length));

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
      expect([...files.keys(), ...PUBLIC_FILES]).toContain(href.slice(ONLINE.length));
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

describe("spec 009 criteria 4 to 6: the publishing file", () => {
  const [head = "", jobs = ""] = workflow.replace(/\r/g, "").split(/^jobs:\n/m);
  const [buildJob = "", deployJob = ""] = jobs.split(/^ {2}deploy:\n/m);
  const steps = [...buildJob.matchAll(/^ +(?:- )?(?:run|uses): ([^\s#]+(?: [^\s#]+)*)/gm)].map((match) => match[1] ?? "");

  it("starts on a push to main, and on nothing else", () => {
    const start = head.match(/^on:\n((?: .*\n)+)/m)?.[1];
    expect(start).toBe("  push:\n    branches: [main]\n");
  });

  it("runs the tests, then the build, and only then hands over the built game", () => {
    const order = ["npm ci", "npm test", "npm run build", "actions/upload-pages-artifact@"];
    const places = order.map((step) => steps.findIndex((found) => found.startsWith(step)));
    expect(places).not.toContain(-1);
    expect(places).toEqual([...places].sort((a, b) => a - b));
  });

  it("goes on after no failure, and publishes only after the build job passed", () => {
    expect(deployJob).toMatch(/^ {4}needs: build$/m);
    expect(workflow).not.toMatch(/continue-on-error|\bif:|always\(\)|\|\|/);
  });

  it("hands over the built game and nothing else", () => {
    expect(buildJob.match(/^ +path: (.+)$/gm)?.map((line) => line.trim())).toEqual(["path: dist"]);
  });

  it("uses only GitHub's own actions, each fixed to an exact version", () => {
    const used = [...workflow.matchAll(/uses: (\S+)/g)].map((match) => match[1]);
    expect(used.length).toBeGreaterThan(0);
    for (const action of used) expect(action).toMatch(/^actions\/[a-z-]+@[0-9a-f]{40}$/);
  });

  it("may read the repo and publish the page, and only the last job may publish", () => {
    const rights = (part: string) => [...part.matchAll(/^ +([a-z-]+): (?:read|write)$/gm)].map((match) => match[0].trim());
    expect(head).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(rights(head)).toEqual(["contents: read"]);
    expect(rights(buildJob)).toEqual([]);
    expect(rights(deployJob)).toEqual(["pages: write", "id-token: write"]);
  });
});
