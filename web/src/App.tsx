import { useRoomConnection } from '@/connection/useRoomConnection'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'

export function App() {
  const { room, foundRoomCode, problem, notice, send } = useRoomConnection()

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
