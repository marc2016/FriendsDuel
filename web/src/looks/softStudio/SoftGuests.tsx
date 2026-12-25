import { AvatarFigure, type AvatarMood } from '@/avatar/AvatarFigure'
import { useAvatarMood } from '@/avatar/moods'
import type { PlayerView, Team, TeamView } from '@/generated/messages'
import { SOFA, seatsOf } from '@/looks/studioRoom/studioRoom'
import { guestSize, type StudioFigure } from './SoftStudio'

// Where the feet of a guest on the sofa are; the seat hides them.
const SEAT_LINE = 103

/** Everyone on the sofas, left to right; `figureOf` draws each guest. */
export function guestsOnSofas(
  teams: TeamView[],
  figureOf: (player: PlayerView, team: Team) => StudioFigure['figure'],
): StudioFigure[] {
  return teams.flatMap(({ id, players }) => {
    const sofa = id === 'RED' ? SOFA.red : SOFA.blue
    const seats = seatsOf(players.length, sofa.left, sofa.width)
    return players.map((player, place) => ({
      id: player.nickname,
      figure: figureOf(player, id),
      at: { x: seats[place], y: SEAT_LINE },
      size: guestSize(seats),
    }))
  })
}

export function Guest({
  player,
  team,
  mood = 'idle',
}: {
  player: PlayerView
  team: Team
  mood?: AvatarMood
}) {
  return (
    <AvatarFigure
      avatar={player.avatar}
      team={team}
      name={player.nickname}
      mood={mood}
      motion={mood === 'happy' ? 'cheer' : 'none'}
    />
  )
}

/** A guest who rejoices or grieves like a figure on a podium. */
export function MovedGuest({ player, team }: { player: PlayerView; team: Team }) {
  return <Guest player={player} team={team} mood={useAvatarMood(player.nickname, team)} />
}
