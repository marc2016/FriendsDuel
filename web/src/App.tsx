import { useRoomConnection } from '@/connection/useRoomConnection'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'
import { MatchPage } from '@/pages/MatchPage'
import { ResultPage } from '@/pages/ResultPage'

export function App() {
  const { room, serverClockOffset, foundRoomCode, problem, notice, send } = useRoomConnection()

  if (room?.phase === 'ROUND') {
    return (
      <MatchPage
        room={room}
        serverClockOffset={serverClockOffset}
        onBuzz={() => send({ type: 'buzz' })}
      />
    )
  }
  if (room?.phase === 'RESULT') {
    return <ResultPage room={room} />
  }
  if (room) {
    return (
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
