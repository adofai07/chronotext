/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // The dev server watches the project for changes to reload the page. These folders hold no code the app
      // imports, only hundreds of thousands of cached sources and review answers (.cache), the build scripts and their
      // vendored sources, the built books (fetched at run time, so a reload reads them fresh) and the production
      // build; watching them made the first page load wait for the scan, and every book build reload the styles.
      ignored: ["**/.cache/**", "**/scripts/**", "**/public/books/**", "**/dist/**"],
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "scripts/**/*.test.mjs"],
    // The corpus tests read whole books (some over a million words) against their sources: a few seconds each alone,
    // more under the full suite, so the default of 5 s is too short for them.
    testTimeout: 60_000,
  },
});
