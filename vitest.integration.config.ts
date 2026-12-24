// Integration tests: need `npm run db:up`, a seeded DB and the app running (INTEGRATION_BASE, default http://localhost:3000).
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)), "@payload-config": fileURLToPath(new URL("./payload/payload.config.ts", import.meta.url)) } },
  test: { include: ["tests/integration/**/*.test.ts"], testTimeout: 60_000, hookTimeout: 120_000, fileParallelism: false },
});
