import { defineConfig, devices } from "@playwright/test";

// Deliberately isolated from any configured production database or email service.
export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3107", screenshot: "only-on-failure", trace: "retain-on-failure" },
  projects: [
    { name: "editorial-unit", testMatch: /unit[\\/](editorial|seo-discoverability|public-contact|inquiry-notification-email|internal-path)\.spec\.ts$/ },
    { name: "editorial-browser", testMatch: /e2e[\\/](editorial|public-website-smoke)\.spec\.ts$/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3107",
    url: "http://127.0.0.1:3107/en", reuseExistingServer: false, timeout: 120_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:9",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "editorial-test-placeholder",
      SUPABASE_SERVICE_ROLE_KEY: "editorial-test-placeholder",
      NEXT_PUBLIC_SITE_URL: "https://www.streheprona.com",
      STREHE_APP_ENV: "test",
    },
  },
});
