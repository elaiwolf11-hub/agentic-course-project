import { describe, expect, it, vi } from "vitest";
import { behindLoadingScreen } from "../src/render/loadingScreen";

const parts = () => ({ screen: { hidden: true }, sign: { hidden: false }, failed: { hidden: true } });

describe("spec 008b reading 8: the loading screen", () => {
  it("shows the sign while the model loads and is gone afterwards", async () => {
    const page = parts();
    let finish: (value: string) => void = () => undefined;
    const load = behindLoadingScreen(page, () => new Promise<string>((done) => (finish = done)));
    expect(page).toEqual({ screen: { hidden: false }, sign: { hidden: false }, failed: { hidden: true } });
    finish("model");
    expect(await load).toBe("model");
    expect(page.screen.hidden).toBe(true);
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
