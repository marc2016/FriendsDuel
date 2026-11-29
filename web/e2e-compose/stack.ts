import { execFileSync } from 'node:child_process'
import { SITE_ADMIN_SECRET } from '../e2e/siteAdminSecret'

export const PROJECT = 'friendsduel-e2e'
export const PORT = 8090

export function compose(...args: string[]) {
  return execFileSync('docker', ['compose', '--project-name', PROJECT, ...args], {
    cwd: '..',
    env: {
      ...process.env,
      FRIENDSDUEL_PORT: String(PORT),
      FRIENDSDUEL_TEST_ROUND_ENABLED: 'true',
      FRIENDSDUEL_SITE_ADMIN_SECRET: SITE_ADMIN_SECRET,
    },
    encoding: 'utf8',
  })
}

// A device with an address of its own: a container in the network the web container is reachable
// from. It sends each secret and returns the message of each reply.
export function signInFromAnotherDevice(secrets: string[]): string[] {
  const script = `
    const secrets = ${JSON.stringify(secrets)}
    const replies = []
    const socket = new WebSocket('ws://web/ws')
    const next = () => socket.send(JSON.stringify({ type: 'signInAsSiteAdmin', secret: secrets[replies.length] }))
    socket.onopen = next
    socket.onmessage = (message) => {
      const reply = JSON.parse(message.data)
      replies.push(reply.message ?? reply.type)
      if (replies.length < secrets.length) next()
      else { console.log(JSON.stringify(replies)); process.exit(0) }
    }
  `
  const output = execFileSync(
    'docker',
    ['run', '--rm', '--network', `${PROJECT}_public`, 'node:22-slim', 'node', '-e', script],
    { encoding: 'utf8' },
  )
  return JSON.parse(output)
}
