import { defineConfig } from "vitest/config";

// Vitest config - Node environment for domain tests without a browser.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
