import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import config from './playwright.config'

const E2E_DIR = join(dirname(fileURLToPath(import.meta.url)), 'e2e')
const POSTGRES_DATA = '/var/lib/postgresql/data'

const springServers = [config.webServer ?? []]
  .flat()
  .filter((server) => server.command.includes('spring-boot:run'))

function composeFileOf(server: (typeof springServers)[number]) {
  return server.env?.SPRING_DOCKER_COMPOSE_FILE ?? ''
}

function projectNameIn(composeFile: string) {
  return /^name:\s*(\S+)\s*$/m.exec(readFileSync(composeFile, 'utf8'))?.[1]
}

describe('the Spring servers of the browser tests', () => {
  it('are the two of the first pair and the poster pair', () => {
    expect(springServers).toHaveLength(2)
  })

  it.each(springServers.map((server) => [server.port, server]))(
    'on port %s starts its database from a Compose file of its own under e2e/',
    (_port, server) => {
      expect(server.env?.SPRING_DOCKER_COMPOSE_ENABLED).toBe('true')
      expect(dirname(composeFileOf(server))).toBe(E2E_DIR)
      expect(composeFileOf(server)).not.toMatch(/server[\\/]compose\.yaml$/)
      expect(projectNameIn(composeFileOf(server))).toMatch(/^friendsduel-e2e-/)
    },
  )

  it.each(springServers.map((server) => [server.port, server]))(
    'on port %s removes the container of its database before Maven starts',
    (_port, server) => {
      const removal = server.command.indexOf(
        `docker compose -f '${composeFileOf(server)}' down --volumes`,
      )

      expect(removal).toBe(0)
      expect(server.command.indexOf('./mvnw')).toBeGreaterThan(removal)
    },
  )

  it.each(springServers.map((server) => [server.port, server]))(
    'on port %s keeps the data of its database in memory only',
    (_port, server) => {
      const compose = readFileSync(composeFileOf(server), 'utf8')

      expect(compose).toMatch(new RegExp(`^\\s+tmpfs:\\s*\\n\\s+- ${POSTGRES_DATA}\\s*$`, 'm'))
      expect(compose).not.toMatch(/^\s+volumes:/m)
    },
  )

  it('do not share a database', () => {
    const projects = springServers.map((server) => projectNameIn(composeFileOf(server)))

    expect(new Set(projects).size).toBe(springServers.length)
  })
})
