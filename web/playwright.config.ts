import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'
import { FAKE_TMDB_PORT, POSTER_APP_PORT, POSTER_SERVER_PORT } from './e2e/fakeTmdb'
import { SITE_ADMIN_SECRET } from './e2e/siteAdminSecret'

// Both Spring servers run from the same server/target. Playwright starts the web servers one after
// the other, each once the one before is listening, so the first compiles the server once and both
// then start without compiling: the second never rewrites the classes the first is running from.
// The pair with a TMDB key keeps the settings it saves in a database of its own, so that they change
// neither the other pair nor local development, even where the database of the server is given from
// outside.
const POSTER_DATABASE = fileURLToPath(new URL('./e2e/compose.poster-db.yaml', import.meta.url))

const SPRING_BOOT_RUN =
  './mvnw -q spring-boot:run ' +
  '-Dmaven.resources.skip=true -Dmaven.main.skip=true -Dmaven.test.skip=true'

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
      command: `./mvnw -q compile && ${SPRING_BOOT_RUN}`,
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
      command: SPRING_BOOT_RUN,
      cwd: '../server',
      env: {
        SERVER_PORT: `${POSTER_SERVER_PORT}`,
        SPRING_DOCKER_COMPOSE_ENABLED: 'true',
        SPRING_DOCKER_COMPOSE_FILE: POSTER_DATABASE,
        FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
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
