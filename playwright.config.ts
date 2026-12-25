import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:3210" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 3210",
    url: "http://localhost:3210",
    reuseExistingServer: false,
    env: { GITHUB_TOKEN: "", VERCEL: "" }, // tests never call GitHub or load analytics, whatever the shell or .env.local holds
  },
});
