import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/unit",
  testMatch: /(activation|internal-path|public-contact|inquiry-notification-email|inbox-notification-email|inspection-lab-access|founding-funnel|cron-authorization|meta-webhook|seo-discoverability|messaging-parser|messaging-normalize|messaging-ingest|meta-ingest-cron|agent-operator|operator-workflows)\.spec\.ts$/,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
});
