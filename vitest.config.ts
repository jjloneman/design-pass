import { defineConfig, type ViteUserConfig } from "vitest/config";

/** The test config: which tests run, and the coverage they must reach. */
const CONFIG: ViteUserConfig = defineConfig({
  test: {
    // An explicit `include` counts an untested script against coverage instead
    // of leaving it out of the report.
    coverage: {
      exclude: ["scripts/**/*.test.ts"],
      include: ["scripts/**/*.ts"],
      provider: "v8",
      reporter: ["text"],
      thresholds: { 100: true },
    },
    include: ["scripts/**/*.test.ts"],
  },
});

export default CONFIG;
