import { useEffect } from 'react'
import { type InterventionControls } from '@/components/AdminBar'
import { ShowMomentOverlays } from '@/components/ShowMomentOverlays'
import { EntrancesContext } from '@/connection/entrances'
import { PreviousScoresContext } from '@/connection/previousScores'
import { ShowMomentsContext } from '@/connection/showMoments'
import { useRoomConnection } from '@/connection/useRoomConnection'
import { useSiteAdminConnection } from '@/connection/useSiteAdminConnection'
import { isAdminAreaAddress } from '@/lib/adminArea'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'
import { MatchPage } from '@/pages/MatchPage'
import { ResultPage } from '@/pages/ResultPage'
import { RoundBreakPage } from '@/pages/RoundBreakPage'
import { SiteAdminPage } from '@/pages/SiteAdminPage'
import { SpectatorPage, SpectatorWaitingPage } from '@/pages/SpectatorPage'

export function App() {
  return isAdminAreaAddress() ? <AdminArea /> : <PlayerAndSpectatorArea />
}

function AdminArea() {
  const { rooms, overviewCurrent, problem, signIn, closeRoom } = useSiteAdminConnection()
  return (
    <SiteAdminPage
      rooms={rooms}
      overviewCurrent={overviewCurrent}
      problem={problem}
      onSignIn={signIn}
      onCloseRoom={closeRoom}
    />
  )
}

function PlayerAndSpectatorArea() {
  const {
    room,
    serverClockOffset,
    showMoments,
    entrances,
    previousScores,
    foundRoomCode,
    problem,
    notice,
    watchedCode,
    send,
    watch,
  } = useRoomConnection()
  const phase = room?.phase

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase])

  if (room) {
    const interventions: InterventionControls = {
      onPause: () => send({ type: 'pauseMatch' }),
      onResume: () => send({ type: 'resumeMatch' }),
      onSkipRound: () => send({ type: 'skipRound' }),
      onSetScore: (team, points) => send({ type: 'setScore', team, points }),
      onRemovePlayer: (nickname) => send({ type: 'removePlayer', nickname }),
      onMovePlayer: (nickname, team) => send({ type: 'movePlayer', nickname, team }),
    }
    return (
      <EntrancesContext value={entrances}>
        <ShowMomentsContext value={showMoments}>
          <PreviousScoresContext value={previousScores}>
            {watchedCode ? (
              <SpectatorPage room={room} serverClockOffset={serverClockOffset} />
            ) : (
              <>
                {room.phase === 'LOBBY' && (
                  <LobbyPage
                    room={room}
                    problem={problem}
                    onChangeTeam={(team) => send({ type: 'changeTeam', team })}
                    onLeave={() => send({ type: 'leaveRoom' })}
                    onRemovePlayer={interventions.onRemovePlayer}
                    onMovePlayer={interventions.onMovePlayer}
                    onAddPlaylistEntry={(roundType, settings) =>
                      send({ type: 'addPlaylistEntry', roundType, settings })
                    }
                    onRemovePlaylistEntry={(position) =>
                      send({ type: 'removePlaylistEntry', position })
                    }
                    onMovePlaylistEntry={(from, to) =>
                      send({ type: 'movePlaylistEntry', from, to })
                    }
                    onSetMultiplier={(position, multiplier) =>
                      send({ type: 'setMultiplier', position, multiplier })
                    }
                    onStartMatch={() => send({ type: 'startMatch' })}
                  />
                )}
                {room.phase === 'ROUND' && (
                  <MatchPage
                    room={room}
                    serverClockOffset={serverClockOffset}
                    onBuzz={() => send({ type: 'buzz' })}
                    interventions={interventions}
                    problem={problem}
                  />
                )}
                {room.phase === 'ROUND_BREAK' && (
                  <RoundBreakPage
                    room={room}
                    onDeclareReady={() => send({ type: 'declareReady' })}
                    onStartNextRound={() => send({ type: 'startNextRound' })}
                    interventions={interventions}
                    problem={problem}
                  />
                )}
                {room.phase === 'RESULT' && (
                  <ResultPage
                    room={room}
                    onReturnToLobby={() => send({ type: 'returnToLobby' })}
                    problem={problem}
                  />
                )}
              </>
            )}
            <ShowMomentOverlays teams={room.teams} large={Boolean(watchedCode)} />
          </PreviousScoresContext>
        </ShowMomentsContext>
      </EntrancesContext>
    )
  }
  if (watchedCode) {
    return <SpectatorWaitingPage code={watchedCode} />
  }
  if (foundRoomCode) {
    return (
      <JoinPage
        code={foundRoomCode}
        problem={problem}
        onJoin={(nickname, team) => send({ type: 'joinRoom', code: foundRoomCode, nickname, team })}
        onWatch={() => watch(foundRoomCode)}
      />
    )
  }
  return (
    <HomePage
      notice={notice}
      problem={problem}
      onOpenRoom={(nickname, team) => send({ type: 'openRoom', nickname, team })}
      onFindRoom={(code) => send({ type: 'findRoom', code })}
    />
  )
}
