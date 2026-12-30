/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "scripts/**/*.test.mjs"],
    // The corpus tests read whole books (some over a million words) against their sources: a few seconds each alone,
    // more under the full suite, so the default of 5 s is too short for them.
    testTimeout: 60_000,
  },
});
