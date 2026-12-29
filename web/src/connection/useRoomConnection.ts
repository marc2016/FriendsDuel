import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { rememberAccountFrom, resumeAccountMessage, type SignedInPlayer } from '@/account/account'
import {
  bestOffset,
  RESYNC_MILLIS,
  sampleOf,
  SAMPLE_SPACING_MILLIS,
  SAMPLES_ON_CONNECT,
  SAMPLES_ON_RESYNC,
  withSample,
  type ClockSample,
} from '@/connection/clockSync'
import { entrancesBetween, NO_ENTRANCES, type Entrances } from '@/connection/entrances'
import {
  closeWithoutAbortingHandshake,
  NO_CONNECTION,
  RECONNECT_DELAY_MILLIS,
  sendOver,
  serverUrl,
} from '@/connection/socket'
import { isMovement, tellMovement } from '@/connection/movements'
import { scoresIn, type PreviousScores } from '@/connection/previousScores'
import {
  forgetSessionKey,
  rememberedSessionKey,
  rememberedSessionKeyFor,
  rememberSessionKey,
  rememberSessionKeyOfRoom,
} from '@/connection/sessionKey'
import { isShowMoment, mustBeDrawn, type NumberedShowMoment } from '@/connection/showMoments'
import {
  invitedRoomCode,
  leaveInvitationAddress,
  leaveSpectatorAddress,
  moveToSpectatorAddressOf,
  watchedRoomCode,
} from '@/lib/invitation'
import { libraryPlace } from '@/lib/libraryAddress'
import { isLeaderboardAddress } from '@/lib/leaderboardAddress'
import { isProfileAddress } from '@/lib/profileAddress'
import type {
  AiProvidersView,
  CatalogGame,
  ClientMessageUnion,
  LeaderboardView,
  NoticeFromSiteAdmin,
  ProfileView,
  RoomFound,
  RoomOfAccountView,
  RoomView,
  ServerMessageUnion,
  Waved,
} from '@/generated/messages'

// A change of the room may come from anyone, so it leaves a rejection of the viewer's action shown.
function changesTheRoom(message: ServerMessageUnion) {
  return message.type === 'roomView' || message.type === 'waved' || isShowMoment(message)
}

// A new profile action makes the notice about the previous one stale.
const PROFILE_ACTIONS: ReadonlySet<ClientMessageUnion['type']> = new Set([
  'saveProfile',
  'changePassword',
  'deleteOwnAccount',
])

/** The report the player is writing, or has just sent. */
export type OpenReport = { aboutContent: boolean; received: boolean; problem?: string }

export type NumberedSiteAdminNotice = NoticeFromSiteAdmin & { id: number }

// The phase and the round of a room; a rejection belongs to the stage in which its action was taken.
function stageOf(view: RoomView | undefined) {
  return view && `${view.phase}:${view.match?.round?.number ?? ''}`
}

export function useRoomConnection() {
  const socket = useRef<WebSocket | null>(null)
  const [watchedCode, setWatchedCode] = useState(watchedRoomCode)
  const watchUnanswered = useRef(false)
  const [room, setRoom] = useState<RoomView | null>(null)
  const [serverClockOffset, setServerClockOffset] = useState(0)
  const [showMoments, setShowMoments] = useState<NumberedShowMoment[]>([])
  const lastDrawnShowMoment = useRef(0)
  const [entrances, setEntrances] = useState<Entrances>(NO_ENTRANCES)
  const [previousScores, setPreviousScores] = useState<PreviousScores>({})
  const [wave, setWave] = useState<Waved>()
  const [foundRoom, setFoundRoom] = useState<RoomFound>()
  const [invitationPending, setInvitationPending] = useState(
    () => Boolean(invitedRoomCode()) && !isProfileAddress() && !isLeaderboardAddress(),
  )
  const [problem, setProblem] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [siteAdminNotice, setSiteAdminNotice] = useState<NumberedSiteAdminNotice>()
  const [account, setAccount] = useState<SignedInPlayer>()
  const [ownRooms, setOwnRooms] = useState<RoomOfAccountView[]>()
  const [profile, setProfile] = useState<ProfileView>()
  const [leaderboard, setLeaderboard] = useState<LeaderboardView>()
  const [games, setGames] = useState<CatalogGame[]>()
  const [aiProviders, setAiProviders] = useState<AiProvidersView>()
  const [checkingAiKey, setCheckingAiKey] = useState(false)
  const [report, setReport] = useState<OpenReport>()
  const [spectators, setSpectators] = useState(0)
  const shownStage = useRef<string>(undefined)
  const stageOfOwnAction = useRef<string>(undefined)
  const unansweredAction = useRef<ClientMessageUnion['type']>(undefined)

  useEffect(() => {
    lastDrawnShowMoment.current = showMoments.at(-1)?.id ?? lastDrawnShowMoment.current
  }, [showMoments])

  useEffect(() => {
    let givenUp = false
    let showMomentsSoFar = 0
    let lastMomentToDraw = 0
    let siteAdminNoticesSoFar = 0
    let nextAttempt: ReturnType<typeof setTimeout> | undefined
    let connection: WebSocket
    let clockSamples: ClockSample[] = []
    // The seat this tab holds. Another tab may sit in another room meanwhile, so a new connection
    // returns to this one and not to the seat taken last.
    let ownRoomCode: string | undefined
    let ownSessionKey: string | undefined
    let clockSyncs: ReturnType<typeof setTimeout>[] = []
    let resync: ReturnType<typeof setInterval> | undefined

    function stopSyncingClock() {
      clockSyncs.forEach(clearTimeout)
      clockSyncs = []
      clearInterval(resync)
    }

    // A few samples spread out, so that one delayed by chance does not decide the offset.
    function syncClock(over: WebSocket, samples: number) {
      for (let sample = 0; sample < samples; sample++) {
        clockSyncs.push(
          setTimeout(() => {
            if (over.readyState === WebSocket.OPEN) {
              over.send(JSON.stringify({ type: 'syncClock', deviceTime: Date.now() }))
            }
          }, sample * SAMPLE_SPACING_MILLIS),
        )
      }
    }

    function stopSpectating() {
      watchUnanswered.current = false
      leaveSpectatorAddress()
      setWatchedCode(undefined)
    }

    function connect() {
      let previousView: RoomView | undefined
      // The server answers the return to the seat first, before anything else sent with it.
      let returnUnanswered = false
      let resumeUnanswered = false
      let invitationUnanswered = false
      connection = new WebSocket(serverUrl())
      socket.current = connection
      const sendNow = (message: ClientMessageUnion) => connection.send(JSON.stringify(message))
      connection.addEventListener('open', () => {
        if (givenUp) {
          return
        }
        setProblem((shown) => (shown === NO_CONNECTION ? undefined : shown))
        setSpectators(0)
        stageOfOwnAction.current = undefined
        stopSyncingClock()
        syncClock(connection, SAMPLES_ON_CONNECT)
        resync = setInterval(() => syncClock(connection, SAMPLES_ON_RESYNC), RESYNC_MILLIS)
        const resumeAccount = resumeAccountMessage()
        if (resumeAccount) {
          resumeUnanswered = true
          sendNow(resumeAccount)
        }
        // The profile and the leaderboard may be open in another tab beside the room; returning to
        // the seat there would take the seat away from the tab of the room.
        if (isProfileAddress() || isLeaderboardAddress()) {
          return
        }
        const codeToWatch = watchedRoomCode()
        if (codeToWatch) {
          watchUnanswered.current = true
          sendNow({ type: 'watchRoom', code: codeToWatch })
          return
        }
        const code = invitedRoomCode()
        // A link leads to the room it names, also on a device that has a seat in another one.
        const roomCode = ownRoomCode ?? code ?? null
        const sessionKey = roomCode ? rememberedSessionKeyFor(roomCode) : rememberedSessionKey()
        if (sessionKey) {
          returnUnanswered = true
          ownSessionKey = sessionKey
          sendNow({ type: 'returnToSeat', sessionKey, roomCode })
        }
        if (code) {
          invitationUnanswered = true
          sendNow({ type: 'findRoom', code })
        }
        if (libraryPlace()) {
          sendNow({ type: 'showGameCatalog' })
        }
      })
      const forgetShownRoom = () => {
        previousView = undefined
        setRoom(null)
        setFoundRoom(undefined)
        setAiProviders(undefined)
        setSiteAdminNotice(undefined)
        setReport(undefined)
      }
      // The address of a room just left would lead back to it with the next connection.
      const leaveOwnRoom = () => {
        if (ownRoomCode && invitedRoomCode()?.toUpperCase() === ownRoomCode) {
          leaveInvitationAddress()
        }
        ownRoomCode = undefined
        ownSessionKey = undefined
      }
      const forgetRoom = () => {
        if (ownSessionKey) {
          forgetSessionKey(ownSessionKey)
        }
        leaveOwnRoom()
        forgetShownRoom()
      }
      const sitIn = (roomCode: string) => {
        if (!ownSessionKey || ownRoomCode === roomCode) {
          return
        }
        ownRoomCode = roomCode
        rememberSessionKey(ownSessionKey)
        rememberSessionKeyOfRoom(roomCode, ownSessionKey)
        const invited = invitedRoomCode()
        if (invited && invited.toUpperCase() !== roomCode) {
          leaveInvitationAddress()
        }
      }
      const answersAnEarlierStage = () =>
        stageOfOwnAction.current !== undefined && stageOfOwnAction.current !== shownStage.current
      connection.addEventListener('message', (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as ServerMessageUnion
        // The answer to a clock sync answers no action and changes no room.
        if (message.type === 'clockSynced') {
          clockSamples = withSample(
            clockSamples,
            sampleOf(message.deviceTime, message.serverTime, Date.now()),
          )
          const offset = bestOffset(clockSamples)
          if (offset !== undefined) {
            setServerClockOffset(offset)
          }
          return
        }
        // Movements come many times a second and go straight to the picture that shows them.
        if (isMovement(message)) {
          tellMovement(message.effect)
          return
        }
        // The catalog may come unasked, right before the rejection of a game no longer on offer.
        if (message.type === 'gameCatalog') {
          setGames(message.games)
          return
        }
        // Asked for again and again, so it answers no action and leaves a rejection shown.
        if (message.type === 'roomsOfAccount') {
          setOwnRooms(message.rooms)
          return
        }
        if (message.type === 'spectatorCount') {
          setSpectators(message.devices)
          return
        }
        // Comes from outside the room and answers no action either.
        if (message.type === 'noticeFromSiteAdmin') {
          setSiteAdminNotice({ ...message, id: ++siteAdminNoticesSoFar })
          return
        }
        if (resumeUnanswered && (message.type === 'signedIn' || message.type === 'signedOut')) {
          resumeUnanswered = false
          setAccount(rememberAccountFrom(message))
          return
        }
        // Anything but a change of the room answers the action; later answers belong to no stage.
        let answeredAction: ClientMessageUnion['type'] | undefined
        if (!changesTheRoom(message)) {
          setProblem(
            message.type === 'rejected' && !answersAnEarlierStage() ? message.message : undefined,
          )
          setCheckingAiKey(false)
          stageOfOwnAction.current = undefined
          answeredAction = unansweredAction.current
          unansweredAction.current = undefined
        }
        // The form outlives the change to the next round, and so does the reason shown in it.
        if (message.type === 'rejected' && answeredAction === 'sendReport') {
          setProblem(undefined)
          setReport((sent) => sent && { ...sent, problem: message.message })
          return
        }
        const answersTheReturn = returnUnanswered
        returnUnanswered = false
        if (message.type === 'rejected' && watchUnanswered.current) {
          stopSpectating()
          forgetShownRoom()
        } else if (message.type === 'rejected' && answersTheReturn) {
          forgetShownRoom()
        } else if (message.type === 'rejected' && invitationUnanswered) {
          invitationUnanswered = false
          leaveInvitationAddress()
          setInvitationPending(false)
        } else if (message.type === 'roomView') {
          // A slow device may not have drawn yet what this view is about to empty. Effects that
          // come faster than such a device draws are left out, or it would fall further behind.
          if (lastMomentToDraw > lastDrawnShowMoment.current) {
            flushSync(() => setShowMoments((undrawn) => [...undrawn]))
          }
          watchUnanswered.current = false
          if (!watchedRoomCode()) {
            sitIn(message.code)
          }
          setInvitationPending(false)
          setNotice(undefined)
          setRoom(message)
          // Until the clock is synced, the time the view was sent is the best guess.
          if (clockSamples.length === 0) {
            setServerClockOffset(message.serverTime - Date.now())
          }
          setShowMoments([])
          setEntrances(entrancesBetween(previousView, message))
          setPreviousScores(scoresIn(previousView))
          previousView = message
          if (stageOf(message) !== shownStage.current) {
            setProblem(undefined)
          }
          shownStage.current = stageOf(message)
        } else if (isShowMoment(message)) {
          const numbered = { id: ++showMomentsSoFar, moment: message }
          if (mustBeDrawn(message)) {
            lastMomentToDraw = numbered.id
          }
          setShowMoments((earlier) => [...earlier, numbered])
        } else if (message.type === 'waved') {
          setWave(message)
        } else if (message.type === 'seatGranted') {
          ownSessionKey = message.sessionKey
          rememberSessionKey(message.sessionKey)
          setSpectators(0)
        } else if (message.type === 'signedIn' || message.type === 'signedOut') {
          setAccount(rememberAccountFrom(message))
          if (message.type === 'signedOut' && answeredAction === 'deleteOwnAccount') {
            setNotice('Dein Konto ist gelöscht.')
          }
        } else if (message.type === 'profileView') {
          setProfile(message)
          if (answeredAction === 'changePassword') {
            setNotice('Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet.')
          }
        } else if (message.type === 'aiProvidersView') {
          setAiProviders(message)
        } else if (message.type === 'reportBegun') {
          setReport({ aboutContent: message.aboutContent, received: false })
        } else if (message.type === 'reportReceived') {
          setReport((sent) => sent && { ...sent, received: true })
        } else if (message.type === 'leaderboardView') {
          setLeaderboard(message)
        } else if (message.type === 'roomFound') {
          invitationUnanswered = false
          setInvitationPending(false)
          setFoundRoom(message)
        } else if (message.type === 'roomLeft') {
          forgetRoom()
        } else if (message.type === 'removedFromRoom') {
          forgetRoom()
          setNotice('Du wurdest aus dem Raum entfernt.')
        } else if (message.type === 'seatMovedAway') {
          forgetRoom()
          setNotice('Dein Platz ist auf ein anderes Gerät umgezogen.')
        } else if (message.type === 'roomClosed') {
          stopSpectating()
          forgetRoom()
          setNotice('Dieser Raum wurde geschlossen.')
        } else if (message.type === 'roomDeleted') {
          stopSpectating()
          leaveOwnRoom()
          forgetShownRoom()
          setNotice('Diesen Raum gibt es nicht mehr.')
        }
      })
      connection.addEventListener('close', () => {
        stopSyncingClock()
        if (!givenUp) {
          setCheckingAiKey(false)
          nextAttempt = setTimeout(connect, RECONNECT_DELAY_MILLIS)
        }
      })
    }

    connect()
    return () => {
      givenUp = true
      clearTimeout(nextAttempt)
      stopSyncingClock()
      closeWithoutAbortingHandshake(connection)
    }
  }, [])

  const send = useCallback((message: ClientMessageUnion) => {
    setProblem(undefined)
    if (PROFILE_ACTIONS.has(message.type)) {
      setNotice(undefined)
    }
    unansweredAction.current = message.type
    stageOfOwnAction.current = shownStage.current
    setCheckingAiKey(message.type === 'saveAiKey')
    if (message.type === 'sendReport') {
      setReport((written) => written && { ...written, problem: undefined })
    }
    sendOver(socket.current, message, () => {
      setCheckingAiKey(false)
      setProblem(NO_CONNECTION)
    })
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

  // A connection that is not open yet asks by itself once it opens, from the address.
  const showGameCatalog = useCallback(() => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ type: 'showGameCatalog' } satisfies ClientMessageUnion))
    }
  }, [])

  const showOwnRooms = useCallback(() => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(
        JSON.stringify({ type: 'showRoomsOfAccount' } satisfies ClientMessageUnion),
      )
    }
  }, [])

  const dismissProblem = useCallback(() => setProblem(undefined), [])
  const closeReport = useCallback(() => {
    setReport(undefined)
    setProblem(undefined)
  }, [])
  const dismissSiteAdminNotice = useCallback(() => setSiteAdminNotice(undefined), [])

  return {
    room,
    serverClockOffset,
    showMoments,
    entrances,
    previousScores,
    wave,
    foundRoomCode: foundRoom?.code,
    foundRoomLook: foundRoom?.look,
    pendingInvitationCode: invitationPending ? invitedRoomCode() : undefined,
    problem,
    notice,
    siteAdminNotice,
    dismissSiteAdminNotice,
    watchedCode,
    account,
    ownRooms: account && ownRooms,
    profile,
    leaderboard,
    games,
    aiProviders,
    checkingAiKey,
    report,
    spectators,
    closeReport,
    showGameCatalog,
    showOwnRooms,
    dismissProblem,
    send,
    watch,
  }
}
