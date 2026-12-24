import { execFileSync } from 'node:child_process'
import { SITE_ADMIN_SECRET } from '../e2e/siteAdminSecret'

export const PROJECT = 'friendsduel-e2e'
export const PORT = 8090

export function compose(...args: string[]) {
  return execFileSync('docker', ['compose', '--project-name', PROJECT, ...args], {
    cwd: '..',
    env: {
      COMPOSE_FILE: 'compose.yaml:compose.build.yaml:web/e2e-compose/compose.fake-tmdb.yaml',
      ...process.env,
      FRIENDSDUEL_PORT: String(PORT),
      FRIENDSDUEL_TEST_ROUND_ENABLED: 'true',
      FRIENDSDUEL_INTRO_ENABLED: 'false',
      FRIENDSDUEL_SHOW_ADVANCE: 'AUTOMATIC',
      FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
      FRIENDSDUEL_DB_PASSWORD: 'e2e-db-password',
    },
    encoding: 'utf8',
  })
}

export function addressOfWeb() {
  const container = compose('ps', '--quiet', 'web').trim()
  return execFileSync(
    'docker',
    [
      'inspect',
      '--format',
      `{{(index .NetworkSettings.Networks "${PROJECT}_internal").IPAddress}}`,
      container,
    ],
    { encoding: 'utf8' },
  ).trim()
}

// Docker hands a recreated container its old address again if it is free, so a placeholder takes
// that address while the web container is created anew.
export function recreateWebWithNewAddress() {
  compose('rm', '--stop', '--force', 'web')
  const placeholder = execFileSync(
    'docker',
    [
      'run',
      '--detach',
      '--rm',
      '--network',
      `${PROJECT}_internal`,
      'node:22.23.5-bookworm-slim',
      'sleep',
      '300',
    ],
    { encoding: 'utf8' },
  ).trim()
  try {
    compose('up', '--detach', '--wait', '--no-deps', '--force-recreate', 'web')
  } finally {
    execFileSync('docker', ['rm', '--force', placeholder])
  }
}

// A device with an address of its own: a container in the network the web container is reachable
// from. It sends each secret and returns the message of each reply.
export function signInFromAnotherDevice(secrets: string[]): string[] {
  const script = `
    const secrets = ${JSON.stringify(secrets)}
    const replies = []
    const giveUp = (reason) => { console.error(reason); process.exit(1) }
    setTimeout(() => giveUp('no reply within 10 s after ' + JSON.stringify(replies)), 10000)
    const socket = new WebSocket('ws://web:8080/ws')
    const next = () => socket.send(JSON.stringify({ type: 'signInAsSiteAdmin', secret: secrets[replies.length] }))
    socket.onopen = next
    socket.onerror = () => giveUp('connection failed')
    socket.onclose = () => giveUp('connection closed after ' + JSON.stringify(replies))
    socket.onmessage = (message) => {
      const reply = JSON.parse(message.data)
      replies.push(reply.message ?? reply.type)
      if (replies.length < secrets.length) next()
      else { console.log(JSON.stringify(replies)); process.exit(0) }
    }
  `
  const output = execFileSync(
    'docker',
    [
      'run',
      '--rm',
      '--network',
      `${PROJECT}_public`,
      'node:22.23.5-bookworm-slim',
      'node',
      '-e',
      script,
    ],
    { encoding: 'utf8', timeout: 60_000 },
  )
  return JSON.parse(output)
}
