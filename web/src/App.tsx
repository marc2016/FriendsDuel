import { EveningLead } from '@/components/wheel/EveningLead'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { type InterventionControls } from '@/components/AdminBar'
import { DirectorBar } from '@/components/DirectorBar'
import { GameRatingPopup } from '@/components/GameRatingPopup'
import { ReportDialog } from '@/components/ReportDialog'
import { RoomAccountField } from '@/components/RoomAccountField'
import { type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { OwnBreak } from '@/components/stage/OwnBreak'
import { ShowMomentOverlays } from '@/components/ShowMomentOverlays'
import { SiteAdminNotice } from '@/components/SiteAdminNotice'
import { directorIn, viewerIn } from '@/lib/viewer'
import { breakIn } from '@/looks/studioBreak/breakTimeline'
import { RedCarpetIntro } from '@/looks/redCarpet/RedCarpetIntro'
import { EntrancesContext } from '@/connection/entrances'
import { RoomPlayersContext, roomPlayersOf } from '@/connection/roomPlayers'
import { GameChangeContext } from '@/connection/gameChange'
import { LeavingRoomContext } from '@/connection/leavingRoom'
import { ReportProblemContext } from '@/connection/problemReports'
import { SpectatorsContext } from '@/connection/spectators'
import { PreviousScoresContext } from '@/connection/previousScores'
import { ShowMomentsContext } from '@/connection/showMoments'
import { useRoomConnection } from '@/connection/useRoomConnection'
import { useSiteAdminConnection } from '@/connection/useSiteAdminConnection'
import { isAdminAreaAddress } from '@/lib/adminArea'
import { useLibraryPlace } from '@/lib/libraryAddress'
import { useFullGameAreaWhile } from '@/lib/fullGameArea'
import { isLeaderboardAddress } from '@/lib/leaderboardAddress'
import { isProfileAddress } from '@/lib/profileAddress'
import type { ClientMessageUnion, RoomView } from '@/generated/messages'
import { DEFAULT_LOOK } from '@/looks/looks'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import { useOwnLook } from '@/looks/ownLook'
import { HomePage } from '@/pages/HomePage'
import { GameDetailsPage } from '@/pages/GameDetailsPage'
import { GameLibraryPage } from '@/pages/GameLibraryPage'
import { JoinPage } from '@/pages/JoinPage'
import { LeaderboardPage } from '@/pages/LeaderboardPage'
import { LobbyPage } from '@/pages/LobbyPage'
import { MatchPage } from '@/pages/MatchPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { useRoomBeforeBreak } from '@/connection/useRoomBeforeBreak'
import { useStandings } from '@/connection/useStandings'
import { ResultPage } from '@/pages/ResultPage'
import { RoundBreakPage } from '@/pages/RoundBreakPage'
import { SiteAdminPage } from '@/pages/SiteAdminPage'
import { VotePage } from '@/pages/VotePage'
import type { Act } from '@/rounds/roundTypes'
import { NO_FILTER } from '@/rounds/gameFilter'
import { SpectatorPage, SpectatorWaitingPage } from '@/pages/SpectatorPage'
import { OwnShowSound } from '@/sound/OwnShowSound'
import { TitleMusicContext, useTitleMusic } from '@/sound/useTitleMusic'
import type { MusicPlace } from '@/sound/TitleMusic'

export function App() {
  return isAdminAreaAddress() ? <AdminArea /> : <PlayerAndSpectatorArea />
}

function AdminArea() {
  const admin = useSiteAdminConnection()
  return (
    <LookOfTheScreen look={DEFAULT_LOOK}>
      <SiteAdminPage
        rooms={admin.rooms}
        overviewCurrent={admin.overviewCurrent}
        problem={admin.problem}
        signedInAs={admin.signedInAs}
        accounts={admin.accounts}
        accountNotice={admin.accountNotice}
        siteSettings={admin.siteSettings}
        serverStatus={admin.serverStatus}
        adminLog={admin.adminLog}
        usage={admin.usage}
        content={admin.content}
        announcedTo={admin.announcedTo}
        onDismissProblem={admin.dismissProblem}
        onSignIn={admin.signIn}
        onSignInWithAccount={admin.signInWithAccount}
        onSignOut={admin.signOut}
        onCloseRoom={admin.closeRoom}
        onAppointRoomAdmin={admin.appointRoomAdmin}
        onRemovePlayer={admin.removePlayer}
        onPauseRoom={admin.pauseRoom}
        onResumeRoom={admin.resumeRoom}
        onShowServerStatus={admin.showServerStatus}
        onShowAccounts={admin.showAccounts}
        onResetPassword={admin.resetPassword}
        onDeleteAccount={admin.deleteAccount}
        onSetSuperAdmin={admin.setSuperAdmin}
        onBlockAccount={admin.blockAccount}
        onShowSiteSettings={admin.showSiteSettings}
        onSaveTmdbApiKey={admin.saveTmdbApiKey}
        onRemoveTmdbApiKey={admin.removeTmdbApiKey}
        onSwitchGame={admin.switchGame}
        onSwitchTestRound={admin.switchTestRound}
        onSwitchMusicQuiz={admin.switchMusicQuiz}
        onSwitchMaintenance={admin.switchMaintenance}
        onSendAnnouncement={admin.sendAnnouncement}
        onSaveLanguageModel={admin.saveLanguageModel}
        onRemoveLanguageModel={admin.removeLanguageModel}
        onSwitchThinkingBots={admin.switchThinkingBots}
        onShowAdminLog={admin.showAdminLog}
        reports={admin.reports}
        onShowReports={admin.showReports}
        onSettleReport={admin.settleReport}
        onShowUsage={admin.showUsage}
      />
    </LookOfTheScreen>
  )
}

function PlayerAndSpectatorArea() {
  const connection = useRoomConnection()
  const ownLook = useOwnLook()
  if (isProfileAddress()) {
    return (
      <LookOfTheScreen look={ownLook ?? DEFAULT_LOOK}>
        <ProfileScreen connection={connection} />
      </LookOfTheScreen>
    )
  }
  if (isLeaderboardAddress()) {
    return (
      <LookOfTheScreen look={ownLook ?? DEFAULT_LOOK}>
        <LeaderboardScreen connection={connection} />
      </LookOfTheScreen>
    )
  }
  const lookOfTheRoom = connection.room?.look ?? connection.foundRoomLook ?? DEFAULT_LOOK
  // The spectator view is the television of everyone in the room, so it keeps the look of the room.
  const forEveryone = connection.watchedCode || (connection.room && directorIn(connection.room))
  return (
    <LookOfTheScreen look={forEveryone ? lookOfTheRoom : (ownLook ?? lookOfTheRoom)}>
      <PlayerAndSpectatorScreens connection={connection} />
    </LookOfTheScreen>
  )
}

function accountActionsOver(send: (message: ClientMessageUnion) => void) {
  return {
    onRegister: (username: string, password: string) =>
      send({ type: 'register', username, password }),
    onSignIn: (username: string, password: string) => send({ type: 'signIn', username, password }),
    onSignOut: () => send({ type: 'signOut' }),
  }
}

function ownRoomActionsOver(send: (message: ClientMessageUnion) => void) {
  return {
    onEnterRoom: (code: string) => send({ type: 'enterRoomOfAccount', code }),
    onCloseRoom: (code: string) => send({ type: 'closeRoomOfAccount', code }),
  }
}

function ProfileScreen({ connection }: { connection: ReturnType<typeof useRoomConnection> }) {
  const { room, account, ownRooms, showOwnRooms, profile, problem, notice, send } = connection
  // The profile shows no room: the start page returns to the seat just taken.
  const entered = room !== null
  useEffect(() => {
    if (entered) {
      window.location.assign('/')
    }
  }, [entered])
  const showProfile = useCallback(() => send({ type: 'showProfile' }), [send])
  return (
    <ProfilePage
      account={account}
      profile={profile}
      problem={problem}
      onShowProfile={showProfile}
      notice={notice}
      onSaveProfile={(nickname, avatar) => send({ type: 'saveProfile', nickname, avatar })}
      onChangePassword={(currentPassword, newPassword) =>
        send({ type: 'changePassword', currentPassword, newPassword })
      }
      onDeleteOwnAccount={(password) => send({ type: 'deleteOwnAccount', password })}
      ownRooms={ownRooms}
      onShowOwnRooms={showOwnRooms}
      {...ownRoomActionsOver(send)}
      {...accountActionsOver(send)}
    />
  )
}

function LeaderboardScreen({ connection }: { connection: ReturnType<typeof useRoomConnection> }) {
  const { account, leaderboard, problem, send } = connection
  const showLeaderboard = useCallback(() => send({ type: 'showLeaderboard' }), [send])
  return (
    <LeaderboardPage
      account={account}
      leaderboard={leaderboard}
      problem={problem}
      onShowLeaderboard={showLeaderboard}
      {...accountActionsOver(send)}
    />
  )
}

function musicPlaceOf(
  { room, watchedCode, pendingInvitationCode, foundRoomCode }: ReturnType<typeof useRoomConnection>,
  inLibrary: boolean,
): MusicPlace {
  if (watchedCode || (room && directorIn(room))) return 'watch'
  if (room) return room.phase === 'LOBBY' ? 'lobby' : 'game'
  if (pendingInvitationCode) return 'join'
  return foundRoomCode && !inLibrary ? 'join' : 'start'
}

function PlayerAndSpectatorScreens({
  connection,
}: {
  connection: ReturnType<typeof useRoomConnection>
}) {
  const library = useLibraryPlace()
  const { games, showGameCatalog, send } = connection
  const changeGame = useMemo(
    () => ({
      games,
      onShowCatalog: showGameCatalog,
      onChange: (game: string) => send({ type: 'changeGame', game }),
    }),
    [games, showGameCatalog, send],
  )
  const music = useTitleMusic(musicPlaceOf(connection, library.place !== undefined))
  return (
    <TitleMusicContext value={music.controls}>
      <GameChangeContext value={changeGame}>
        <ScreenOfTheMoment
          connection={connection}
          library={library}
          onOpeningRoom={music.openingRoom}
        />
      </GameChangeContext>
    </TitleMusicContext>
  )
}

function ScreenOfTheMoment({
  connection,
  library,
  onOpeningRoom,
}: {
  connection: ReturnType<typeof useRoomConnection>
  library: ReturnType<typeof useLibraryPlace>
  onOpeningRoom: () => void
}) {
  const {
    room,
    serverClockOffset,
    showMoments,
    entrances,
    previousScores,
    wave,
    foundRoomCode,
    pendingInvitationCode,
    problem,
    notice,
    siteAdminNotice,
    dismissSiteAdminNotice,
    watchedCode,
    account,
    games,
    aiProviders,
    checkingAiKey,
    report,
    spectators,
    closeReport,
    showGameCatalog,
    ownRooms,
    showOwnRooms,
    dismissProblem,
    send,
    watch,
  } = connection
  const [libraryFilter, setLibraryFilter] = useState(NO_FILTER)
  const showAiProviders = useCallback(() => send({ type: 'showAiProviders' }), [send])
  const phase = room?.phase
  const plays = Boolean(room && !directorIn(room))
  const leavingRoom = useMemo(
    () => ({ leave: () => send({ type: 'leaveRoom' }), duringEvening: phase !== 'LOBBY', plays }),
    [send, phase, plays],
  )
  const reportProblem = useCallback(() => send({ type: 'beginReport' }), [send])
  useFullGameAreaWhile(phase === 'ROUND' || phase === 'ROUND_BREAK')
  const standings = useStandings(room ?? undefined)
  const pageRoom = useRoomBeforeBreak(room ?? undefined)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])

  const accountFieldActions = { ...accountActionsOver(send), onDismissProblem: dismissProblem }

  if (room && pageRoom) {
    const interventions: InterventionControls = {
      onPause: () => send({ type: 'pauseMatch' }),
      onResume: () => send({ type: 'resumeMatch' }),
      onSkipRound: () => send({ type: 'skipRound' }),
    }
    const settingsControls: SettingsControls = {
      onSetMaxPlayers: (maxPlayers) => send({ type: 'setMaxPlayers', maxPlayers }),
      onSetShowAdvance: (advance) => send({ type: 'setShowAdvance', advance }),
      onSetRoomLook: (look) => send({ type: 'setRoomLook', look }),
      onCloseRoom: () => send({ type: 'closeOwnRoom' }),
      playing: {
        account,
        onStopPlaying: () => send({ type: 'stopPlaying' }),
        onStartPlaying: (nickname, team, avatar) =>
          send({ type: 'startPlaying', nickname, team, avatar }),
      },
      onAddPlaylistEntry: (roundType, position) =>
        send({ type: 'addPlaylistEntry', roundType, settings: null, position: position ?? null }),
      onSetEveningOrder: (order) => send({ type: 'setEveningOrder', order }),
      onSetEveningPreview: (preview) => send({ type: 'setEveningPreview', preview }),
      onSetGameChoice: (choice) => send({ type: 'setGameChoice', choice }),
      onSetRatingSettings: (ratings) => send({ type: 'setRatingSettings', ratings }),
      onRemovePlaylistEntry: (position) => send({ type: 'removePlaylistEntry', position }),
      onMovePlaylistEntry: (from, to) => send({ type: 'movePlaylistEntry', from, to }),
      onSetMultiplier: (position, multiplier) =>
        send({ type: 'setMultiplier', position, multiplier }),
      onSetPlaylistEntrySettings: (position, settings) =>
        send({ type: 'setPlaylistEntrySettings', position, settings }),
      onAddBot: (level, team) => send({ type: 'addBot', level, team }),
      onRemovePlayer: (nickname) => send({ type: 'removePlayer', nickname }),
      onMovePlayer: (nickname, team) => send({ type: 'movePlayer', nickname, team }),
      onHandOverAdmin: (nickname) => send({ type: 'handOverAdmin', nickname }),
      aiKeys: {
        view: aiProviders,
        checking: checkingAiKey,
        onShow: showAiProviders,
        onSave: (provider, model, apiKey) => send({ type: 'saveAiKey', provider, model, apiKey }),
        onUse: (provider) => send({ type: 'useAiProvider', provider }),
        onRemove: (provider) => send({ type: 'removeAiKey', provider }),
      },
      onCorrectScore: (team, amount) => send({ type: 'correctScore', team, amount }),
    }
    const director = directorIn(room)
    // On the television and for a room admin who does not play, the screen is there for everyone.
    const forEveryone = Boolean(watchedCode || director)
    const viewer = forEveryone ? undefined : viewerIn(room)
    const viewerIsAdmin = viewer?.admin || director?.admin
    const act: Act = (action, input) =>
      send({
        type: 'actInRound',
        action,
        text: input?.text ?? null,
        choice: input?.choice ?? null,
        durationMillis: input?.durationMillis ?? null,
      })
    const reportDialog = report && (
      <ReportDialog
        aboutContent={report.aboutContent}
        received={report.received}
        problem={report.problem ?? problem}
        onSend={(kind, text, device) => send({ type: 'sendReport', kind, text, device })}
        onClose={closeReport}
      />
    )
    const pause = breakIn(room.match)
    const accountField = (
      <RoomAccountField account={account} problem={problem} {...accountFieldActions} />
    )
    const smallAccountField = (
      <RoomAccountField small account={account} problem={problem} {...accountFieldActions} />
    )
    return (
      <EntrancesContext value={entrances}>
        <RoomPlayersContext value={roomPlayersOf(room)}>
          <ShowMomentsContext value={showMoments}>
            <PreviousScoresContext value={previousScores}>
              {watchedCode ? (
                <SpectatorPage
                  room={room}
                  serverClockOffset={serverClockOffset}
                  standings={standings}
                />
              ) : director ? (
                <LeavingRoomContext value={leavingRoom}>
                  <ReportProblemContext value={reportProblem}>
                    <SpectatorPage
                      room={withSurprisesHidden(room)}
                      serverClockOffset={serverClockOffset}
                      standings={standings}
                      directorBar={(compact) => (
                        <DirectorBar
                          room={room}
                          problem={problem}
                          compact={compact}
                          controls={{
                            onStartMatch: () => send({ type: 'startMatch' }),
                            onCloseVote: () => send({ type: 'closeVote' }),
                            onCancelVote: () => send({ type: 'cancelVote' }),
                            onStartNextRound: () => send({ type: 'startNextRound' }),
                            onReturnToLobby: () => send({ type: 'returnToLobby' }),
                            onAct: act,
                            interventions,
                            settingsControls,
                          }}
                        />
                      )}
                    />
                    {reportDialog}
                  </ReportProblemContext>
                </LeavingRoomContext>
              ) : (
                <OwnShowSound
                  room={room}
                  standings={standings}
                  serverClockOffset={serverClockOffset}
                >
                  <SpectatorsContext value={spectators}>
                    <LeavingRoomContext value={leavingRoom}>
                      <ReportProblemContext value={reportProblem}>
                        {/* The page of the game stays below the break, so that no input is lost. */}
                        <div inert={pause !== undefined} className={pause && 'invisible'}>
                          {pageRoom.phase === 'LOBBY' && (
                            <LobbyPage
                              room={pageRoom}
                              problem={problem}
                              onChangeTeam={(team) => send({ type: 'changeTeam', team })}
                              onStartMatch={() => send({ type: 'startMatch' })}
                              settingsControls={settingsControls}
                              accountField={accountField}
                            />
                          )}
                          {pageRoom.phase === 'VOTE' && (
                            <VotePage
                              room={pageRoom}
                              serverClockOffset={serverClockOffset}
                              onVote={(games, done) => send({ type: 'castVotes', games, done })}
                              onCloseVote={() => send({ type: 'closeVote' })}
                              onCancelVote={() => send({ type: 'cancelVote' })}
                              onStartMatch={() => send({ type: 'startMatch' })}
                              accountField={accountField}
                              problem={problem}
                            />
                          )}
                          {pageRoom.phase === 'ROUND' && (
                            <MatchPage
                              room={pageRoom}
                              serverClockOffset={serverClockOffset}
                              onBuzz={() => send({ type: 'buzz' })}
                              onAct={act}
                              interventions={interventions}
                              settingsControls={settingsControls}
                              accountField={accountField}
                              smallAccountField={smallAccountField}
                              problem={problem}
                            />
                          )}
                          {pageRoom.phase === 'ROUND_BREAK' && (
                            <RoundBreakPage
                              room={pageRoom}
                              standings={standings}
                              onAccept={() => send({ type: 'acceptAnnouncement' })}
                              onStartNextRound={() => send({ type: 'startNextRound' })}
                              interventions={interventions}
                              settingsControls={settingsControls}
                              accountField={accountField}
                              problem={problem}
                            />
                          )}
                          {pageRoom.phase === 'RESULT' && (
                            <ResultPage
                              room={pageRoom}
                              onReturnToLobby={() => send({ type: 'returnToLobby' })}
                              settingsControls={settingsControls}
                              accountField={accountField}
                              problem={problem}
                            />
                          )}
                        </div>
                        {pause && (
                          <OwnBreak
                            room={room}
                            pause={pause}
                            serverClockOffset={serverClockOffset}
                            interventions={interventions}
                            settingsControls={settingsControls}
                            accountField={accountField}
                            smallAccountField={smallAccountField}
                            problem={problem}
                          />
                        )}
                        <GameRatingPopup
                          room={room}
                          serverClockOffset={serverClockOffset}
                          onRate={(stars) => send({ type: 'rateGame', stars })}
                        />
                        {reportDialog}
                      </ReportProblemContext>
                    </LeavingRoomContext>
                  </SpectatorsContext>
                </OwnShowSound>
              )}
              <ShowMomentOverlays teams={room.teams} large={forEveryone} />
              {siteAdminNotice && (
                <SiteAdminNotice
                  key={siteAdminNotice.id}
                  notice={siteAdminNotice}
                  large={forEveryone}
                  onDone={dismissSiteAdminNotice}
                />
              )}
              <EveningLead
                room={room}
                serverClockOffset={serverClockOffset}
                large={forEveryone}
                onSkip={viewerIsAdmin ? interventions.onResume : undefined}
              />
              <RedCarpetIntro
                room={room}
                serverClockOffset={serverClockOffset}
                onSkip={viewerIsAdmin ? interventions.onResume : undefined}
                viewerNickname={viewer?.nickname}
                onWave={() => send({ type: 'wave' })}
                wave={wave}
              />
            </PreviousScoresContext>
          </ShowMomentsContext>
        </RoomPlayersContext>
      </EntrancesContext>
    )
  }
  if (watchedCode) {
    return <SpectatorWaitingPage code={watchedCode} />
  }
  if (pendingInvitationCode) {
    return <SpectatorWaitingPage code={pendingInvitationCode} />
  }
  const accountFieldBeforeJoining = (
    <RoomAccountField beforeJoining account={account} problem={problem} {...accountFieldActions} />
  )
  // A problem belongs to the page on which it came up.
  const go = (address: string) => {
    dismissProblem()
    library.go(address)
  }
  // The address stays in the library during a game started there: leaving the room leads back to it.
  const openGame = library.place?.game
  if (openGame) {
    return (
      <GameDetailsPage
        accountField={accountFieldBeforeJoining}
        key={openGame}
        gameId={openGame}
        games={games}
        onShowCatalog={showGameCatalog}
        onStart={(nickname, avatar, bots) => {
          onOpeningRoom()
          send({ type: 'openQuickGame', nickname, team: 'RED', avatar, game: openGame, bots })
        }}
        onStartWithoutPlaying={() => {
          onOpeningRoom()
          send({ type: 'openRoomWithoutPlaying', game: openGame })
        }}
        onGo={go}
        account={account}
        problem={problem}
        notice={notice}
      />
    )
  }
  if (library.place) {
    return (
      <GameLibraryPage
        accountField={accountFieldBeforeJoining}
        games={games}
        filter={libraryFilter}
        onFilter={setLibraryFilter}
        onShowCatalog={showGameCatalog}
        onGo={go}
        notice={notice}
      />
    )
  }
  if (foundRoomCode) {
    return (
      <JoinPage
        accountField={accountFieldBeforeJoining}
        code={foundRoomCode}
        problem={problem}
        onJoin={(nickname, team, avatar) =>
          send({ type: 'joinRoom', code: foundRoomCode, nickname, team, avatar })
        }
        onWatch={() => watch(foundRoomCode)}
        account={account}
      />
    )
  }
  return (
    <HomePage
      notice={notice}
      problem={problem}
      onOpenRoom={(nickname, team, avatar) => {
        onOpeningRoom()
        send({ type: 'openRoom', nickname, team, avatar })
      }}
      onOpenRoomWithoutPlaying={() => {
        onOpeningRoom()
        send({ type: 'openRoomWithoutPlaying', game: null })
      }}
      onFindRoom={(code) => send({ type: 'findRoom', code })}
      onGo={go}
      account={account}
      ownRooms={ownRooms}
      onShowOwnRooms={showOwnRooms}
      {...ownRoomActionsOver(send)}
      {...accountActionsOver(send)}
    />
  )
}

// Everybody looks at the screen of a director, who plans the surprises in the settings.
function withSurprisesHidden(room: RoomView): RoomView {
  if (room.preview !== 'SURPRISE' || (room.phase !== 'LOBBY' && room.phase !== 'VOTE')) return room
  return {
    ...room,
    playlist: room.playlist.map((entry) => ({
      ...entry,
      roundType: null,
      settings: null,
      hidden: true,
    })),
  }
}
