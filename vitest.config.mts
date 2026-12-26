import { defineConfig } from "vitest/config";

export default defineConfig({
  // So that "@/lib/..." means the same as in the app
  resolve: { tsconfigPaths: true },
  // Some tests play hundreds of whole matches
  test: { testTimeout: 60_000 },
});
