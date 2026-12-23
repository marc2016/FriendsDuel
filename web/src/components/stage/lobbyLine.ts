import type { RoomView } from '@/generated/messages'

/** What the host says in the lobby: who is still missing, or that it is about to begin. */
export function lobbyLine({ teams }: RoomView): string {
  const [fewest, most] = [...teams].sort((one, other) => one.players.length - other.players.length)
  if (fewest.players.length === 0) return `Team ${fewest.name} sucht noch Mitspieler!`
  const missing = most.players.length - fewest.players.length
  if (missing === 1) return `Bei ${fewest.name} ist noch ein Platz frei!`
  if (missing > 1) return `Bei ${fewest.name} sind noch ${missing} Plätze frei!`
  const admin = teams.flatMap((team) => team.players).find((player) => player.admin)
  return admin ? `Alle da? ${admin.nickname} startet gleich.` : 'Gleich geht es los!'
}

const MOST_FREE_SEATS = 3

/** How many free places a team shows at its desk, so that both teams could be as many. */
export function freeSeatsIn({ teams }: RoomView, team: string): number {
  const most = Math.max(1, ...teams.map((each) => each.players.length))
  const players = teams.find((each) => each.id === team)!.players.length
  return Math.min(most - players, MOST_FREE_SEATS)
}
