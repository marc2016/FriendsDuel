import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 360, height: 640 },
  },
  webServer: [
    {
      command: './mvnw -q spring-boot:run',
      cwd: '../server',
      env: {
        FRIENDSDUEL_TEST_ROUND_ENABLED: 'true',
        FRIENDSDUEL_SITE_ADMIN_SECRET: 'sesam-oeffne-dich',
      },
      port: 8080,
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --strictPort',
      port: 5173,
      reuseExistingServer: false,
    },
  ],
})
