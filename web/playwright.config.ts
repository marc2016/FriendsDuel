import { defineConfig } from '@playwright/test'
import { FAKE_TMDB_PORT, POSTER_APP_PORT, POSTER_SERVER_PORT } from './e2e/fakeTmdb'
import { SITE_ADMIN_SECRET } from './e2e/siteAdminSecret'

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
      command: 'node e2e/fakeTmdb.ts',
      port: FAKE_TMDB_PORT,
      reuseExistingServer: false,
    },
    {
      command: './mvnw -q spring-boot:run',
      cwd: '../server',
      env: {
        FRIENDSDUEL_TEST_ROUND_ENABLED: 'true',
        FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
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
    {
      command: './mvnw -q spring-boot:run',
      cwd: '../server',
      env: {
        SERVER_PORT: `${POSTER_SERVER_PORT}`,
        FRIENDSDUEL_TMDB_API_KEY: 'fake-tmdb-key',
        FRIENDSDUEL_TMDB_API_URL: `http://localhost:${FAKE_TMDB_PORT}/3`,
        FRIENDSDUEL_TMDB_IMAGE_URL: `http://localhost:${FAKE_TMDB_PORT}/t/p`,
      },
      port: POSTER_SERVER_PORT,
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -- --strictPort --bypass-lock --port ${POSTER_APP_PORT}`,
      env: { SERVER_PORT: `${POSTER_SERVER_PORT}` },
      port: POSTER_APP_PORT,
      reuseExistingServer: false,
    },
  ],
})
