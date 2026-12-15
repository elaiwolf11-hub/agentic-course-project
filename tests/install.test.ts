import { build, type Rolldown } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

/** Where the game stands online (spec 009): in a folder of the site. */
const ONLINE = "https://example.test/agentic-course-project/";
const BUILD_TIMEOUT_MS = 60_000;
/** Spec 010, U1 (the user, 2026-12-16). */
const NAME = "Spirit Warrior";
/** The icon sizes Chrome and Edge ask for (spec 010, Numbers). */
const ICON_SIZES = [192, 512];
/** The files Vite copies from `public/` as they are (the build output does not list those), by their name in the game's folder. */
const PUBLIC_TEXT = folderNames(import.meta.glob<string>("../public/*.webmanifest", { query: "?raw", import: "default", eager: true }));
const PUBLIC_PICTURES = folderNames(import.meta.glob<string>("../public/*.png", { query: "?inline", import: "default", eager: true }));

function folderNames(found: Record<string, string>): Map<string, string> {
  return new Map(Object.entries(found).map(([path, content]) => [path.slice("../public/".length), content]));
}

/** The bytes of a picture that Vite handed over as a data address. */
function bytesOf(dataAddress: string): Uint8Array {
  return Uint8Array.from(atob(dataAddress.split(",")[1] ?? ""), (letter) => letter.charCodeAt(0));
}

interface AppIcon {
  readonly src: string;
  readonly sizes: string;
  readonly type: string;
}

/** A PNG's width and height, read from its header. */
function pngSize(bytes: Uint8Array): { width: number; height: number } {
  expect(String.fromCharCode(...bytes.subarray(1, 4))).toBe("PNG");
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

describe("spec 010: the built game describes itself as an app", () => {
  let files: Map<string, string>;
  let page: string;
  let manifestAddress: string;
  let manifest: Record<string, unknown>;

  beforeAll(async () => {
    const result = (await build({ logLevel: "silent", build: { write: false } })) as Rolldown.RolldownOutput;
    files = new Map(result.output.map((file) => [file.fileName, String(file.type === "chunk" ? file.code : file.source)]));
    page = files.get("index.html") ?? "";
    const link = page.match(/<link\b[^>]*\brel="manifest"[^>]*\bhref="([^"]+)"/)?.[1] ?? "";
    manifestAddress = new URL(link, ONLINE).href;
    const inFolder = manifestAddress.slice(ONLINE.length);
    const text = files.get(inFolder) ?? PUBLIC_TEXT.get(inFolder) ?? "";
    manifest = JSON.parse(text || "{}") as Record<string, unknown>;
  }, BUILD_TIMEOUT_MS);

  const online = (address: unknown): string => new URL(String(address), manifestAddress).href;

  it("the page names its app description, inside the folder (criterion 1)", () => {
    expect(manifestAddress.startsWith(ONLINE)).toBe(true);
    expect(manifest).not.toEqual({});
  });

  it("is called Spirit Warrior, under the icon and on the window (criterion 1, U1)", () => {
    expect(manifest.name).toBe(NAME);
    expect(manifest.short_name).toBe(NAME);
  });

  it("opens in a window of its own at the plain link, the game's folder (criterion 2)", () => {
    expect(manifest.display).toBe("standalone");
    expect(online(manifest.start_url)).toBe(ONLINE);
    expect(online(manifest.scope)).toBe(ONLINE);
    // No id of its own: Chromium reads a relative id from the site's root, which would name every app on the site the same.
    // Without one, the app is named by its start address, the game's folder.
    expect(manifest.id).toBeUndefined();
    expect(manifest.prefer_related_applications).toBeUndefined();
  });

  it("has its icon in both sizes Chrome and Edge ask for, as pictures of that size (criterion 1)", () => {
    const icons = (manifest.icons ?? []) as readonly AppIcon[];
    for (const size of ICON_SIZES) {
      const icon = icons.find((found) => found.sizes === `${size}x${size}`);
      expect(icon?.type, `${size}`).toBe("image/png");
      const address = online(icon?.src);
      expect(address.startsWith(ONLINE), address).toBe(true);
      const picture = PUBLIC_PICTURES.get(address.slice(ONLINE.length));
      expect(picture, address).toBeDefined();
      expect(pngSize(bytesOf(picture ?? ""))).toEqual({ width: size, height: size });
    }
  });

  it("the browser tab shows the app's name (criterion 5)", () => {
    expect(page.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(NAME);
  });

  it("keeps nothing on the computer: no service worker, so every start loads the newest game (U2 A, criterion 3)", () => {
    const scripts = [...files].filter(([name]) => name.endsWith(".js"));
    expect(scripts.length).toBeGreaterThan(0);
    for (const [name, code] of scripts) expect(code, name).not.toMatch(/serviceWorker/);
    expect([...files.keys()].filter((name) => /(^|\/)(sw|service-worker)[^/]*\.js$/.test(name))).toEqual([]);
  });
});
