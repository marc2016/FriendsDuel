import { useRoomConnection } from '@/connection/useRoomConnection'
import { HomePage } from '@/pages/HomePage'
import { JoinPage } from '@/pages/JoinPage'
import { LobbyPage } from '@/pages/LobbyPage'

export function App() {
  const { room, foundRoomCode, problem, send } = useRoomConnection()

  if (room) {
    return (
      <LobbyPage
        room={room}
        onChangeTeam={(team) => send({ type: 'changeTeam', team })}
        onLeave={() => send({ type: 'leaveRoom' })}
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
      problem={problem}
      onOpenRoom={(nickname, team) => send({ type: 'openRoom', nickname, team })}
      onFindRoom={(code) => send({ type: 'findRoom', code })}
    />
  )
}
