import { useCallback, useEffect, useRef, useState } from 'react'
import {
  closeWithoutAbortingHandshake,
  NO_CONNECTION,
  RECONNECT_DELAY_MILLIS,
  sendOver,
  serverUrl,
} from '@/connection/socket'
import type { ClientMessageUnion, RoomSummaryView, ServerMessageUnion } from '@/generated/messages'

export function useSiteAdminConnection() {
  const socket = useRef<WebSocket | null>(null)
  const attemptedSecret = useRef<string>(undefined)
  const signedInWith = useRef<string>(undefined)
  const [rooms, setRooms] = useState<RoomSummaryView[]>()
  const [problem, setProblem] = useState<string>()

  useEffect(() => {
    let givenUp = false
    let nextAttempt: ReturnType<typeof setTimeout> | undefined
    let connection: WebSocket

    function connect() {
      connection = new WebSocket(serverUrl())
      socket.current = connection
      connection.addEventListener('open', () => {
        const secret = signedInWith.current
        if (!givenUp && secret !== undefined) {
          connection.send(
            JSON.stringify({
              type: 'signInAsSiteAdmin',
              secret,
            } satisfies ClientMessageUnion),
          )
        }
      })
      connection.addEventListener('message', (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as ServerMessageUnion
        setProblem(message.type === 'rejected' ? message.message : undefined)
        if (message.type === 'roomOverview') {
          signedInWith.current ??= attemptedSecret.current
          setRooms(message.rooms)
        }
      })
      connection.addEventListener('close', () => {
        if (!givenUp) {
          nextAttempt = setTimeout(connect, RECONNECT_DELAY_MILLIS)
        }
      })
    }

    connect()
    return () => {
      givenUp = true
      clearTimeout(nextAttempt)
      closeWithoutAbortingHandshake(connection)
    }
  }, [])

  const send = useCallback((message: ClientMessageUnion) => {
    sendOver(socket.current, message, () => setProblem(NO_CONNECTION))
  }, [])

  const signIn = useCallback(
    (secret: string) => {
      attemptedSecret.current = secret
      send({ type: 'signInAsSiteAdmin', secret })
    },
    [send],
  )
  const closeRoom = useCallback((code: string) => send({ type: 'closeRoom', code }), [send])

  return { rooms, problem, signIn, closeRoom }
}
