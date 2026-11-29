import { defineConfig } from '@playwright/test'
import { PORT } from './e2e-compose/stack'

export default defineConfig({
  testDir: './e2e-compose',
  workers: 1,
  forbidOnly: true,
  reporter: 'list',
  timeout: 120_000,
  globalSetup: './e2e-compose/globalSetup.ts',
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 360, height: 640 },
  },
})
