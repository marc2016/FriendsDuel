import { useCallback, useEffect, useRef, useState } from 'react'
import {
  closeWithoutAbortingHandshake,
  NO_CONNECTION,
  RECONNECT_DELAY_MILLIS,
  sendOver,
  serverUrl,
} from '@/connection/socket'
import { useContentDesk, useHeldContent } from '@/connection/useContentDesk'
import type {
  AccountSummaryView,
  AdminLogEntryView,
  ClientMessageUnion,
  ReportsView,
  RoomSummaryView,
  ServerMessageUnion,
  ServerStatusView,
  SiteSettingsView,
  UsageStatisticsView,
} from '@/generated/messages'

const ACCESS_ENDED = 'Dein Zugang zum Admin-Bereich ist beendet. Melde dich neu an.'

export function useSiteAdminConnection() {
  const socket = useRef<WebSocket | null>(null)
  // Kept to sign in again after a lost connection, only as long as the page is open.
  const attemptedSignIn = useRef<ClientMessageUnion>(undefined)
  const signedInWith = useRef<ClientMessageUnion>(undefined)
  const signingOut = useRef(false)
  const accessEnded = useRef(false)
  const signInAgainUnanswered = useRef(false)
  const [rooms, setRooms] = useState<RoomSummaryView[]>()
  const [signedInAs, setSignedInAs] = useState<string>()
  const [serverStatus, setServerStatus] = useState<ServerStatusView>()
  const [adminLog, setAdminLog] = useState<AdminLogEntryView[]>()
  const [reports, setReports] = useState<ReportsView>()
  const [usage, setUsage] = useState<UsageStatisticsView>()
  const [announcedTo, setAnnouncedTo] = useState<number>()
  const [accounts, setAccounts] = useState<AccountSummaryView[]>()
  const [accountNotice, setAccountNotice] = useState<string>()
  const [siteSettings, setSiteSettings] = useState<SiteSettingsView>()
  const heldContent = useHeldContent()
  const { receive: receiveContent, forget: forgetContent } = heldContent
  const noticeOnceAnswered = useRef<string>(undefined)
  const [problem, setProblem] = useState<string>()
  const [overviewCurrent, setOverviewCurrent] = useState(true)

  useEffect(() => {
    let givenUp = false
    let nextAttempt: ReturnType<typeof setTimeout> | undefined
    let connection: WebSocket

    function forgetSignIn() {
      accessEnded.current = true
      attemptedSignIn.current = undefined
      signedInWith.current = undefined
      setRooms(undefined)
      setAccounts(undefined)
      setAccountNotice(undefined)
      setSiteSettings(undefined)
      setServerStatus(undefined)
      setAdminLog(undefined)
      setReports(undefined)
      setUsage(undefined)
      setAnnouncedTo(undefined)
      forgetContent()
    }

    function connect() {
      connection = new WebSocket(serverUrl())
      socket.current = connection
      connection.addEventListener('open', () => {
        setProblem((shown) => (shown === NO_CONNECTION ? undefined : shown))
        const signInAgain = signedInWith.current
        if (!givenUp && signInAgain !== undefined) {
          signInAgainUnanswered.current = true
          connection.send(JSON.stringify(signInAgain))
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
          forgetSignIn()
        } else if (message.type === 'siteAdminSignedOut') {
          signInAgainUnanswered.current = false
          noticeOnceAnswered.current = undefined
          forgetSignIn()
          setProblem(signingOut.current ? undefined : ACCESS_ENDED)
          signingOut.current = false
        } else if (message.type === 'roomOverview') {
          // An overview may still have been on its way when the access ended.
          if (accessEnded.current) return
          signInAgainUnanswered.current = false
          signedInWith.current ??= attemptedSignIn.current
          setRooms(message.rooms)
          setSignedInAs(message.signedInAs ?? undefined)
          setOverviewCurrent(true)
        } else if (message.type === 'accountOverview') {
          setAccounts(message.accounts)
          setAccountNotice(noticeOnceAnswered.current)
          noticeOnceAnswered.current = undefined
        } else if (message.type === 'siteSettingsView') {
          setSiteSettings(message)
        } else if (message.type === 'serverStatusView') {
          setServerStatus(message)
        } else if (message.type === 'adminLogView') {
          setAdminLog(message.entries)
        } else if (message.type === 'reportsView') {
          setReports(message)
        } else if (message.type === 'usageStatisticsView') {
          setUsage(message)
        } else if (message.type === 'announcementSent') {
          setAnnouncedTo(message.rooms)
        } else {
          receiveContent(message)
        }
      })
      connection.addEventListener('close', () => {
        if (!givenUp) {
          noticeOnceAnswered.current = undefined
          signingOut.current = false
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
  }, [forgetContent, receiveContent])

  const send = useCallback((message: ClientMessageUnion) => {
    setProblem(undefined)
    sendOver(socket.current, message, () => {
      noticeOnceAnswered.current = undefined
      setProblem(NO_CONNECTION)
    })
  }, [])

  // Asked for again and again while it is shown, so it leaves a shown problem alone.
  const refresh = useCallback((message: ClientMessageUnion) => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(message))
    }
  }, [])

  const content = useContentDesk(heldContent, send, refresh)

  const dismissProblem = useCallback(() => setProblem(undefined), [])

  const signIn = useCallback(
    (secret: string) => {
      accessEnded.current = false
      attemptedSignIn.current = { type: 'signInAsSiteAdmin', secret }
      send(attemptedSignIn.current)
    },
    [send],
  )
  const signInWithAccount = useCallback(
    (username: string, password: string) => {
      accessEnded.current = false
      attemptedSignIn.current = { type: 'signInAsSuperAdmin', username, password }
      send(attemptedSignIn.current)
    },
    [send],
  )
  const signOut = useCallback(() => {
    signingOut.current = true
    send({ type: 'signOutAsSiteAdmin' })
  }, [send])
  const showServerStatus = useCallback(() => refresh({ type: 'showServerStatus' }), [refresh])
  const showAdminLog = useCallback(() => refresh({ type: 'showAdminLog' }), [refresh])
  const showReports = useCallback(() => refresh({ type: 'showReports' }), [refresh])
  const settleReport = useCallback(
    (id: number, done: boolean) => send({ type: 'settleReport', id, done }),
    [send],
  )
  const showUsage = useCallback(
    (days: number) => refresh({ type: 'showUsageStatistics', days }),
    [refresh],
  )
  const appointRoomAdmin = useCallback(
    (code: string, nickname: string) => send({ type: 'appointRoomAdmin', code, nickname }),
    [send],
  )
  const removePlayer = useCallback(
    (code: string, nickname: string) => send({ type: 'removePlayerFrom', code, nickname }),
    [send],
  )
  const pauseRoom = useCallback((code: string) => send({ type: 'pauseRoom', code }), [send])
  const resumeRoom = useCallback((code: string) => send({ type: 'resumeRoom', code }), [send])
  const sendAnnouncement = useCallback(
    (text: string) => {
      setAnnouncedTo(undefined)
      send({ type: 'sendAnnouncement', text })
    },
    [send],
  )
  const switchMaintenance = useCallback(
    (enabled: boolean) => send({ type: 'switchMaintenance', enabled }),
    [send],
  )
  const switchGame = useCallback(
    (game: string, enabled: boolean) => send({ type: 'switchGame', game, enabled }),
    [send],
  )
  const setSuperAdmin = useCallback(
    (username: string, superAdmin: boolean) => {
      setAccountNotice(undefined)
      noticeOnceAnswered.current = superAdmin
        ? `${username} ist jetzt Super-Admin und meldet sich hier mit Benutzername und Passwort an.`
        : `${username} ist kein Super-Admin mehr.`
      send({ type: 'setSuperAdmin', username, superAdmin })
    },
    [send],
  )
  const blockAccount = useCallback(
    (username: string, blocked: boolean) => {
      setAccountNotice(undefined)
      noticeOnceAnswered.current = blocked
        ? `Das Konto ${username} ist gesperrt.`
        : `Das Konto ${username} ist entsperrt.`
      send({ type: 'blockAccount', username, blocked })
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
    dismissProblem,
    signIn,
    signInWithAccount,
    signOut,
    signedInAs,
    serverStatus,
    showServerStatus,
    adminLog,
    showAdminLog,
    reports,
    showReports,
    settleReport,
    usage,
    showUsage,
    announcedTo,
    sendAnnouncement,
    switchMaintenance,
    switchGame,
    appointRoomAdmin,
    removePlayer,
    pauseRoom,
    resumeRoom,
    setSuperAdmin,
    blockAccount,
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
    content,
  }
}
