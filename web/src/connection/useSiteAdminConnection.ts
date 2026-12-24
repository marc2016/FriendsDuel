import { useCallback, useEffect, useRef, useState } from 'react'
import {
  closeWithoutAbortingHandshake,
  NO_CONNECTION,
  RECONNECT_DELAY_MILLIS,
  sendOver,
  serverUrl,
} from '@/connection/socket'
import type {
  AccountSummaryView,
  ClientMessageUnion,
  RoomSummaryView,
  ServerMessageUnion,
  SiteSettingsView,
} from '@/generated/messages'

function signInAs(secret: string): ClientMessageUnion {
  return { type: 'signInAsSiteAdmin', secret }
}

export function useSiteAdminConnection() {
  const socket = useRef<WebSocket | null>(null)
  const attemptedSecret = useRef<string>(undefined)
  const signedInWith = useRef<string>(undefined)
  const signInAgainUnanswered = useRef(false)
  const [rooms, setRooms] = useState<RoomSummaryView[]>()
  const [accounts, setAccounts] = useState<AccountSummaryView[]>()
  const [accountNotice, setAccountNotice] = useState<string>()
  const [siteSettings, setSiteSettings] = useState<SiteSettingsView>()
  const noticeOnceAnswered = useRef<string>(undefined)
  const [problem, setProblem] = useState<string>()
  const [overviewCurrent, setOverviewCurrent] = useState(true)

  useEffect(() => {
    let givenUp = false
    let nextAttempt: ReturnType<typeof setTimeout> | undefined
    let connection: WebSocket

    function connect() {
      connection = new WebSocket(serverUrl())
      socket.current = connection
      connection.addEventListener('open', () => {
        setProblem((shown) => (shown === NO_CONNECTION ? undefined : shown))
        const secret = signedInWith.current
        if (!givenUp && secret !== undefined) {
          signInAgainUnanswered.current = true
          connection.send(JSON.stringify(signInAs(secret)))
        }
      })
      connection.addEventListener('message', (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as ServerMessageUnion
        if (message.type === 'rejected') {
          setProblem(message.message)
          noticeOnceAnswered.current = undefined
        }
        if (message.type === 'rejected' && signInAgainUnanswered.current) {
          signInAgainUnanswered.current = false
          signedInWith.current = undefined
          setRooms(undefined)
        } else if (message.type === 'roomOverview') {
          signInAgainUnanswered.current = false
          signedInWith.current ??= attemptedSecret.current
          setRooms(message.rooms)
          setOverviewCurrent(true)
        } else if (message.type === 'accountOverview') {
          setAccounts(message.accounts)
          setAccountNotice(noticeOnceAnswered.current)
          noticeOnceAnswered.current = undefined
        } else if (message.type === 'siteSettingsView') {
          setSiteSettings(message)
        }
      })
      connection.addEventListener('close', () => {
        if (!givenUp) {
          noticeOnceAnswered.current = undefined
          setOverviewCurrent(false)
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
    setProblem(undefined)
    sendOver(socket.current, message, () => {
      noticeOnceAnswered.current = undefined
      setProblem(NO_CONNECTION)
    })
  }, [])

  const signIn = useCallback(
    (secret: string) => {
      attemptedSecret.current = secret
      send(signInAs(secret))
    },
    [send],
  )
  const closeRoom = useCallback((code: string) => send({ type: 'closeRoom', code }), [send])
  const showAccounts = useCallback(() => send({ type: 'showAccounts' }), [send])
  const resetPassword = useCallback(
    (username: string, newPassword: string) => {
      setAccountNotice(undefined)
      noticeOnceAnswered.current = `Das neue Passwort von ${username} gilt. Alle Geräte des Kontos sind abgemeldet.`
      send({ type: 'resetPassword', username, newPassword })
    },
    [send],
  )
  const deleteAccount = useCallback(
    (username: string) => {
      setAccountNotice(undefined)
      noticeOnceAnswered.current = `Das Konto ${username} ist gelöscht.`
      send({ type: 'deleteAccount', username })
    },
    [send],
  )

  const showSiteSettings = useCallback(() => send({ type: 'showSiteSettings' }), [send])
  const saveTmdbApiKey = useCallback(
    (apiKey: string) => send({ type: 'saveTmdbApiKey', apiKey }),
    [send],
  )
  const removeTmdbApiKey = useCallback(() => send({ type: 'removeTmdbApiKey' }), [send])
  const switchTestRound = useCallback(
    (enabled: boolean) => send({ type: 'switchTestRound', enabled }),
    [send],
  )
  const switchMusicQuiz = useCallback(
    (enabled: boolean) => send({ type: 'switchMusicQuiz', enabled }),
    [send],
  )
  const saveLanguageModel = useCallback(
    (url: string, model: string, apiKey: string) =>
      send({ type: 'saveLanguageModel', url, model, apiKey }),
    [send],
  )
  const removeLanguageModel = useCallback(() => send({ type: 'removeLanguageModel' }), [send])
  const switchThinkingBots = useCallback(
    (enabled: boolean) => send({ type: 'switchThinkingBots', enabled }),
    [send],
  )

  return {
    rooms,
    overviewCurrent,
    problem,
    signIn,
    closeRoom,
    accounts,
    accountNotice,
    showAccounts,
    resetPassword,
    deleteAccount,
    siteSettings,
    showSiteSettings,
    saveTmdbApiKey,
    removeTmdbApiKey,
    switchTestRound,
    switchMusicQuiz,
    saveLanguageModel,
    removeLanguageModel,
    switchThinkingBots,
  }
}
