import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'
import {
  FAKE_AI_URL,
  FAKE_DEEZER_URL,
  FAKE_TMDB_PORT,
  POSTER_APP_PORT,
  POSTER_SERVER_PORT,
} from './e2e/fakeTmdb'
import { SITE_ADMIN_SECRET } from './e2e/siteAdminSecret'

// Both Spring servers run from the same server/target. Playwright starts the web servers one after
// the other, each once the one before is listening, so the first compiles the server once and both
// then start without compiling: the second never rewrites the classes the first is running from.
// Each pair keeps what it saves in a database of its own, so that it changes neither the other pair
// nor local development, even where the database of the server is given from outside. The databases
// keep their data in memory, and each run removes their containers first, so that every run starts
// with empty databases, also after an aborted one, and leaves nothing on disk.
const DATABASE = fileURLToPath(new URL('./e2e/compose.db.yaml', import.meta.url))
const POSTER_DATABASE = fileURLToPath(new URL('./e2e/compose.poster-db.yaml', import.meta.url))

// For the server all browsers of a run are one device, which opens far more rooms than an evening.
const ALL_TESTS_FROM_ONE_DEVICE = {
  FRIENDSDUEL_LIMITS_ROOMS_PER_HOUR: '100000',
  FRIENDSDUEL_LIMITS_REGISTRATIONS_PER_HOUR: '100000',
}

const SPRING_BOOT_RUN =
  './mvnw -q spring-boot:run ' +
  '-Dmaven.resources.skip=true -Dmaven.main.skip=true -Dmaven.test.skip=true'

function withEmptyDatabase(composeFile: string, command: string) {
  return `docker compose -f '${composeFile}' down --volumes && ${command}`
}

// The server tests check the calm pace around the questions; here it would only cost time.
const WITHOUT_PACE = {
  FRIENDSDUEL_PACE_READING: '0s',
  FRIENDSDUEL_PACE_SUSPENSE: '0s',
  FRIENDSDUEL_PACE_STANDINGS: '0s',
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'list',
  // Many phones and a television draw on the few cores of a runner at once, so a page may need
  // longer than the usual five seconds to show what has arrived.
  expect: { timeout: 10_000 },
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
      command: withEmptyDatabase(DATABASE, `./mvnw -q compile && ${SPRING_BOOT_RUN}`),
      cwd: '../server',
      env: {
        SPRING_DOCKER_COMPOSE_ENABLED: 'true',
        SPRING_DOCKER_COMPOSE_FILE: DATABASE,
        FRIENDSDUEL_TEST_ROUND_ENABLED: 'true',
        ...ALL_TESTS_FROM_ONE_DEVICE,
        FRIENDSDUEL_INTRO_ENABLED: 'false',
        FRIENDSDUEL_SHOW_ADVANCE: 'AUTOMATIC',
        ...WITHOUT_PACE,
        FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
        FRIENDSDUEL_AIPROVIDERS_TESTURL: FAKE_AI_URL,
        FRIENDSDUEL_COMMONS_UPLOAD_URL: `http://localhost:${FAKE_TMDB_PORT}/commons/`,
      },
      port: 8080,
      timeout: 120_000,
      // Says why, should a server not start in time.
      stdout: 'pipe',
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --strictPort',
      port: 5173,
      reuseExistingServer: false,
    },
    {
      command: withEmptyDatabase(POSTER_DATABASE, SPRING_BOOT_RUN),
      cwd: '../server',
      env: {
        SERVER_PORT: `${POSTER_SERVER_PORT}`,
        SPRING_DOCKER_COMPOSE_ENABLED: 'true',
        SPRING_DOCKER_COMPOSE_FILE: POSTER_DATABASE,
        FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
        FRIENDSDUEL_TMDB_API_KEY: 'fake-tmdb-key',
        ...ALL_TESTS_FROM_ONE_DEVICE,
        FRIENDSDUEL_INTRO_ENABLED: 'false',
        FRIENDSDUEL_SHOW_ADVANCE: 'AUTOMATIC',
        ...WITHOUT_PACE,
        FRIENDSDUEL_TMDB_API_URL: `http://localhost:${FAKE_TMDB_PORT}/3`,
        FRIENDSDUEL_TMDB_IMAGE_URL: `http://localhost:${FAKE_TMDB_PORT}/t/p`,
        FRIENDSDUEL_MUSIC_QUIZ_ENABLED: 'true',
        FRIENDSDUEL_DEEZER_BASE_URL: FAKE_DEEZER_URL,
      },
      port: POSTER_SERVER_PORT,
      timeout: 120_000,
      // Says why, should a server not start in time.
      stdout: 'pipe',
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
