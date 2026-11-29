import { useCallback, useEffect, useRef, useState } from 'react'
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

export function useRoomConnection() {
  const socket = useRef<WebSocket | null>(null)
  const [room, setRoom] = useState<RoomView | null>(null)
  const [problem, setProblem] = useState<string>()

  useEffect(() => {
    const connection = new WebSocket(serverUrl())
    socket.current = connection
    connection.addEventListener('message', (event: MessageEvent<string>) => {
      const message = JSON.parse(event.data) as ServerMessageUnion
      if (message.type === 'roomView') {
        setRoom(message)
      } else {
        setProblem(message.message)
      }
    })
    return () => closeWithoutAbortingHandshake(connection)
  }, [])

  const send = useCallback((message: ClientMessageUnion) => {
    if (socket.current?.readyState !== WebSocket.OPEN) {
      setProblem('Keine Verbindung zum Server. Bitte versuche es gleich noch einmal.')
      return
    }
    socket.current.send(JSON.stringify(message))
  }, [])

  return { room, problem, send }
}
