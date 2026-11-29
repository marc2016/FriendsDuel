import { useCallback, useEffect, useRef, useState } from 'react'
import { invitedRoomCode } from '@/lib/invitation'
import type { ClientMessageUnion, RoomView, ServerMessageUnion } from '@/generated/messages'

function serverUrl() {
  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
  return `${scheme}://${window.location.host}/ws`
}

// Closing a socket mid-handshake makes the browser and the dev proxy log errors;
// React StrictMode triggers exactly that by mounting every effect twice.
function closeWithoutAbortingHandshake(connection: WebSocket) {
  if (connection.readyState === WebSocket.CONNECTING) {
    connection.addEventListener('open', () => connection.close())
  } else {
    connection.close()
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

export function useRoomConnection() {
  const socket = useRef<WebSocket | null>(null)
  const [room, setRoom] = useState<RoomView | null>(null)
  const [foundRoomCode, setFoundRoomCode] = useState<string>()
  const [problem, setProblem] = useState<string>()

  useEffect(() => {
    const connection = new WebSocket(serverUrl())
    socket.current = connection
    let givenUp = false
    connection.addEventListener('open', () => {
      const code = invitedRoomCode()
      if (code && !givenUp) {
        connection.send(JSON.stringify({ type: 'findRoom', code } satisfies ClientMessageUnion))
      }
    })
    connection.addEventListener('message', (event: MessageEvent<string>) => {
      const message = JSON.parse(event.data) as ServerMessageUnion
      setProblem(message.type === 'rejected' ? message.message : undefined)
      if (message.type === 'roomView') {
        setRoom(message)
      } else if (message.type === 'roomFound') {
        setFoundRoomCode(message.code)
      } else if (message.type === 'roomLeft') {
        setRoom(null)
        setFoundRoomCode(undefined)
      }
    })
    return () => {
      givenUp = true
      closeWithoutAbortingHandshake(connection)
    }
  }, [])

  const send = useCallback((message: ClientMessageUnion) => {
    const connection = socket.current
    const data = JSON.stringify(message)
    const reportNoConnection = () =>
      setProblem('Keine Verbindung zum Server. Bitte versuche es gleich noch einmal.')

    if (connection?.readyState === WebSocket.OPEN) {
      connection.send(data)
    } else if (connection?.readyState === WebSocket.CONNECTING) {
      sendOnceConnected(connection, data, reportNoConnection)
    } else {
      reportNoConnection()
    }
  }, [])

  return { room, foundRoomCode, problem, send }
}
