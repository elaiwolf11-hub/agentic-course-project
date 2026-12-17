import { build, type Rolldown } from "vite";

/** Where the game stands online (spec 009): in a folder of the site, not at its root. */
export const ONLINE = "https://example.test/agentic-course-project/";
export const BUILD_TIMEOUT_MS = 60_000;

const PUBLIC = "../public/";

/** A file's name in the game's folder, from its path under `public/`. */
function inFolder(path: string): string {
  return path.slice(PUBLIC.length);
}

/** Every file Vite copies from `public/` into the built game as it is; the build output does not list those. */
export const PUBLIC_FILES: readonly string[] = Object.keys(import.meta.glob("../public/**/*")).map(inFolder);

/** The text of each app description in `public/`, by its name in the game's folder. */
export const PUBLIC_TEXT: ReadonlyMap<string, string> = byFolderName(
  import.meta.glob<string>("../public/*.webmanifest", { query: "?raw", import: "default", eager: true }),
);

/** Each picture in `public/` as a data address, by its name in the game's folder. */
export const PUBLIC_PICTURES: ReadonlyMap<string, string> = byFolderName(
  import.meta.glob<string>("../public/*.png", { query: "?inline", import: "default", eager: true }),
);

function byFolderName(found: Record<string, string>): ReadonlyMap<string, string> {
  return new Map(Object.entries(found).map(([path, content]) => [inFolder(path), content]));
}

/** Builds the game in memory, as `npm run build` does, and returns each built file's text by its name in the folder. */
export async function buildGame(): Promise<ReadonlyMap<string, string>> {
  const result = (await build({ logLevel: "silent", build: { write: false } })) as Rolldown.RolldownOutput;
  return new Map(result.output.map((file) => [file.fileName, String(file.type === "chunk" ? file.code : file.source)]));
}

/** The built game's code files. */
export function scriptsOf(files: ReadonlyMap<string, string>): Array<[string, string]> {
  return [...files].filter(([name]) => name.endsWith(".js"));
}
