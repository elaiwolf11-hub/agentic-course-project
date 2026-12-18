import { defineConfig } from "vitest/config";

export default defineConfig({
  // Online the game stands in a folder of the site, so the page must not look for its files at the root (spec 009).
  base: "./",
  assetsInclude: ["**/*.glb"], // the tests read the model files
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Spec 012: the whole-fight tests (a fight replay is 2,400+ steps) take about 3.5 s each while all files run at once; 5 s was too close.
    testTimeout: 20_000,
  },
});
