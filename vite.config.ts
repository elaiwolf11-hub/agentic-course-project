import { defineConfig } from "vitest/config";

export default defineConfig({
  assetsInclude: ["**/*.glb"], // the tests read the model files
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
