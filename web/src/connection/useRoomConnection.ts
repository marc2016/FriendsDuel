import { useCallback, useEffect, useRef, useState } from 'react'
import { entrancesBetween, NO_ENTRANCES, type Entrances } from '@/connection/entrances'
import { forgetSessionKey, rememberedSessionKey, rememberSessionKey } from '@/connection/sessionKey'
import type { NumberedShowMoment } from '@/connection/showMoments'
import {
  invitedRoomCode,
  leaveSpectatorAddress,
  moveToSpectatorAddressOf,
  watchedRoomCode,
} from '@/lib/invitation'
import type { ClientMessageUnion, RoomView, ServerMessageUnion } from '@/generated/messages'

const RECONNECT_DELAY_MILLIS = 1000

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
  const [watchedCode, setWatchedCode] = useState(watchedRoomCode)
  const watchUnanswered = useRef(false)
  const [room, setRoom] = useState<RoomView | null>(null)
  const [serverClockOffset, setServerClockOffset] = useState(0)
  const [showMoments, setShowMoments] = useState<NumberedShowMoment[]>([])
  const [entrances, setEntrances] = useState<Entrances>(NO_ENTRANCES)
  const [foundRoomCode, setFoundRoomCode] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const [notice, setNotice] = useState<string>()

  useEffect(() => {
    let givenUp = false
    let showMomentsSoFar = 0
    let nextAttempt: ReturnType<typeof setTimeout> | undefined
    let connection: WebSocket

    function stopSpectating() {
      watchUnanswered.current = false
      leaveSpectatorAddress()
      setWatchedCode(undefined)
    }

    function connect() {
      let previousView: RoomView | undefined
      connection = new WebSocket(serverUrl())
      socket.current = connection
      const sendNow = (message: ClientMessageUnion) => connection.send(JSON.stringify(message))
      connection.addEventListener('open', () => {
        if (givenUp) {
          return
        }
        const codeToWatch = watchedRoomCode()
        if (codeToWatch) {
          watchUnanswered.current = true
          sendNow({ type: 'watchRoom', code: codeToWatch })
          return
        }
        const sessionKey = rememberedSessionKey()
        if (sessionKey) {
          sendNow({ type: 'returnToSeat', sessionKey })
        }
        const code = invitedRoomCode()
        if (code) {
          sendNow({ type: 'findRoom', code })
        }
      })
      const forgetShownRoom = () => {
        previousView = undefined
        setRoom(null)
        setFoundRoomCode(undefined)
      }
      const forgetRoom = () => {
        forgetSessionKey()
        forgetShownRoom()
      }
      connection.addEventListener('message', (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as ServerMessageUnion
        setProblem(message.type === 'rejected' ? message.message : undefined)
        if (message.type === 'rejected' && watchUnanswered.current) {
          stopSpectating()
          forgetShownRoom()
        } else if (message.type === 'roomView') {
          watchUnanswered.current = false
          setNotice(undefined)
          setRoom(message)
          setServerClockOffset(message.serverTime - Date.now())
          setShowMoments([])
          setEntrances(entrancesBetween(previousView, message))
          previousView = message
        } else if (message.type === 'scoreChanged' || message.type === 'roundEffect') {
          const numbered = { id: ++showMomentsSoFar, moment: message }
          setShowMoments((earlier) => [...earlier, numbered])
        } else if (message.type === 'seatGranted') {
          rememberSessionKey(message.sessionKey)
        } else if (message.type === 'roomFound') {
          setFoundRoomCode(message.code)
        } else if (message.type === 'roomLeft') {
          forgetRoom()
        } else if (message.type === 'removedFromRoom') {
          forgetRoom()
          setNotice('Der Raum-Admin hat dich aus dem Raum entfernt.')
        } else if (message.type === 'roomDeleted') {
          stopSpectating()
          forgetShownRoom()
          setNotice('Diesen Raum gibt es nicht mehr.')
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

  // A connection that is not open yet asks to watch by itself once it opens, from the address.
  const watch = useCallback((code: string) => {
    moveToSpectatorAddressOf(code)
    setWatchedCode(code)
    if (socket.current?.readyState === WebSocket.OPEN) {
      watchUnanswered.current = true
      socket.current.send(JSON.stringify({ type: 'watchRoom', code } satisfies ClientMessageUnion))
    }
  }, [])

  return {
    room,
    serverClockOffset,
    showMoments,
    entrances,
    foundRoomCode,
    problem,
    notice,
    watchedCode,
    send,
    watch,
  }
}
