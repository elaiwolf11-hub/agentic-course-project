import { describe, expect, it, vi } from "vitest";
import page from "../index.html?raw";
import { behindLoadingScreen } from "../src/render/loadingScreen";
import { showsRodinModel } from "../src/render/modelFigure";
import { chooseCharacter } from "../src/sim/characters";

const parts = () => ({ screen: { hidden: true }, sign: { hidden: false }, failed: { hidden: true } });

describe("spec 008b reading 8: the loading screen", () => {
  it("shows the sign while the model loads, and keeps it for the game to take away with its first picture (V2)", async () => {
    const page = parts();
    let finish: (value: string) => void = () => undefined;
    const load = behindLoadingScreen(page, () => new Promise<string>((done) => (finish = done)));
    expect(page).toEqual({ screen: { hidden: false }, sign: { hidden: false }, failed: { hidden: true } });
    finish("model");
    expect(await load).toBe("model");
    expect(page).toEqual({ screen: { hidden: false }, sign: { hidden: false }, failed: { hidden: true } });
  });

  it("after a failed load the message takes the sign's place, with one line in the console", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const page = parts();
    expect(await behindLoadingScreen(page, () => Promise.reject(new Error("404")))).toBeNull();
    expect(page).toEqual({ screen: { hidden: false }, sign: { hidden: true }, failed: { hidden: false } });
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });
});

describe("spec 008b V3: the sign is there from the moment the page opens", () => {
  /** The page's own small script, which runs before the game's code has arrived. */
  const script = /<script>([\s\S]*?)<\/script>/.exec(page)?.[1] ?? "";

  /** Whether the page itself shows the loading screen for this address. */
  function showsSign(search: string): boolean {
    const screen = { hidden: true };
    new Function("location", "document", script)({ search }, { getElementById: () => screen });
    return !screen.hidden;
  }

  it.each(["", "?model=rodin", "?debug=1&model=rodin", "?model=%72odin", "?model=other", "?model=rodin&character=test", "?character=test", "?model=x&model=rodin", "?model=stickman", "?model=%73tickman", "?model=stickman&character=test"])(
    "follows the same switch as the game: '%s'",
    (search) => {
      expect(showsSign(search)).toBe(showsRodinModel(search, chooseCharacter(search)));
    },
  );

  it("shows it on the plain link, and not for the Stickman (spec 008d criterion 20)", () => {
    expect(showsSign("")).toBe(true);
    expect(showsSign("?model=stickman")).toBe(false);
  });
});
