import { defineConfig } from "vitest/config";

export default defineConfig({
  // Online the game stands in a folder of the site, so the page must not look for its files at the root (spec 009).
  base: "./",
  assetsInclude: ["**/*.glb"], // the tests read the model files
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
