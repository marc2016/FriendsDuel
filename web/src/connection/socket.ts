import type { ClientMessageUnion } from '@/generated/messages'

export function serverUrl() {
  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
  return `${scheme}://${window.location.host}/ws`
}

// Closing a socket mid-handshake makes the browser and the dev proxy log errors;
// React StrictMode triggers exactly that by mounting every effect twice.
export function closeWithoutAbortingHandshake(connection: WebSocket) {
  if (connection.readyState === WebSocket.CONNECTING) {
    connection.addEventListener('open', () => connection.close())
  } else {
    connection.close()
  }
}

export const RECONNECT_DELAY_MILLIS = 1000

export const NO_CONNECTION = 'Keine Verbindung zum Server. Bitte versuche es gleich noch einmal.'

export function sendOver(
  connection: WebSocket | null,
  message: ClientMessageUnion,
  reportNoConnection: () => void,
) {
  const data = JSON.stringify(message)
  if (connection?.readyState === WebSocket.OPEN) {
    connection.send(data)
  } else if (connection?.readyState === WebSocket.CONNECTING) {
    sendOnceConnected(connection, data, reportNoConnection)
  } else {
    reportNoConnection()
  }
}

function sendOnceConnected(connection: WebSocket, data: string, onFailure: () => void) {
  const send = () => {
    connection.removeEventListener('close', onFailure)
    connection.send(data)
  }
  connection.addEventListener('open', send, { once: true })
  connection.addEventListener('close', onFailure, { once: true })
}
