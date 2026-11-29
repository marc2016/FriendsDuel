import { EntrancesContext } from '@/connection/entrances'
import { ShowMomentsContext } from '@/connection/showMoments'
import { useRoomConnection } from '@/connection/useRoomConnection'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'
import { MatchPage } from '@/pages/MatchPage'
import { ResultPage } from '@/pages/ResultPage'
import { RoundBreakPage } from '@/pages/RoundBreakPage'

export function App() {
  const { room, serverClockOffset, showMoments, entrances, foundRoomCode, problem, notice, send } =
    useRoomConnection()

  if (room && room.phase !== 'LOBBY') {
    return (
      <EntrancesContext value={entrances}>
        <ShowMomentsContext value={showMoments}>
          {room.phase === 'ROUND' && (
            <MatchPage
              room={room}
              serverClockOffset={serverClockOffset}
              onBuzz={() => send({ type: 'buzz' })}
            />
          )}
          {room.phase === 'ROUND_BREAK' && (
            <RoundBreakPage
              room={room}
              onDeclareReady={() => send({ type: 'declareReady' })}
              onStartNextRound={() => send({ type: 'startNextRound' })}
            />
          )}
          {room.phase === 'RESULT' && (
            <ResultPage room={room} onReturnToLobby={() => send({ type: 'returnToLobby' })} />
          )}
        </ShowMomentsContext>
      </EntrancesContext>
    )
  }
  if (room) {
    return (
      <EntrancesContext value={entrances}>
        <LobbyPage
          room={room}
          problem={problem}
          onChangeTeam={(team) => send({ type: 'changeTeam', team })}
          onLeave={() => send({ type: 'leaveRoom' })}
          onRemovePlayer={(nickname) => send({ type: 'removePlayer', nickname })}
          onMovePlayer={(nickname, team) => send({ type: 'movePlayer', nickname, team })}
          onAddPlaylistEntry={(roundType, settings) =>
            send({ type: 'addPlaylistEntry', roundType, settings })
          }
          onRemovePlaylistEntry={(position) => send({ type: 'removePlaylistEntry', position })}
          onMovePlaylistEntry={(from, to) => send({ type: 'movePlaylistEntry', from, to })}
          onSetMultiplier={(position, multiplier) =>
            send({ type: 'setMultiplier', position, multiplier })
          }
          onStartMatch={() => send({ type: 'startMatch' })}
        />
      </EntrancesContext>
    )
  }
  if (foundRoomCode) {
    return (
      <JoinPage
        code={foundRoomCode}
        problem={problem}
        onJoin={(nickname, team) => send({ type: 'joinRoom', code: foundRoomCode, nickname, team })}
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
