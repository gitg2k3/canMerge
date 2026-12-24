import { defineConfig } from "@playwright/test";

// PW_BASE=http://localhost:3000 runs against an already-running dev server (fast loop);
// without it, Playwright builds and serves production on :3100 (what CI should run).
const external = process.env.PW_BASE;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  use: { baseURL: external ?? "http://localhost:3100" },
  webServer: external
    ? undefined
    : { command: "npm run build && npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: true, timeout: 300_000 },
});
