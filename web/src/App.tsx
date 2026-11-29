import { useRoomConnection } from '@/connection/useRoomConnection'
import { HomePage } from '@/pages/HomePage'
import { LobbyPage } from '@/pages/LobbyPage'

export function App() {
  const { room, problem, send } = useRoomConnection()

  if (room) {
    return <LobbyPage room={room} />
  }
  return (
    <HomePage
      problem={problem}
      onOpenRoom={(nickname, team) => send({ type: 'openRoom', nickname, team })}
    />
  )
}
