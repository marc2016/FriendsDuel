import type { Avatar, Team, TeamView } from '@/generated/messages'

// The same parts as the server gives the intro pause: an opening, one arrival per player and a
// closing. The server ends the pause; these only place every moment in between.
export const INTRO_OPENING_MILLIS = 3_000
export const INTRO_ARRIVAL_MILLIS = 4_000
export const INTRO_CLOSING_MILLIS = 2_500

export type Arrival = { nickname: string; avatar: Avatar; team: Team; teamName: string }

// Players arrive team by team, in the order the room lists them.
export function arrivalsIn(teams: TeamView[]): Arrival[] {
  return teams.flatMap((team) =>
    team.players.map((player) => ({
      nickname: player.nickname,
      avatar: player.avatar,
      team: team.id,
      teamName: team.name,
    })),
  )
}

export function introDurationMillis(arrivals: number) {
  return INTRO_OPENING_MILLIS + arrivals * INTRO_ARRIVAL_MILLIS + INTRO_CLOSING_MILLIS
}

export type IntroMoment =
  | { part: 'opening'; at: number }
  | { part: 'arrival'; index: number; at: number }
  | { part: 'closing'; at: number }

// Where the intro stands after the given time, each part with the time since it began.
export function introMomentAt(elapsedMillis: number, arrivals: number): IntroMoment {
  const elapsed = Math.max(0, elapsedMillis)
  if (elapsed < INTRO_OPENING_MILLIS) {
    return { part: 'opening', at: elapsed }
  }
  const sinceOpening = elapsed - INTRO_OPENING_MILLIS
  const index = Math.floor(sinceOpening / INTRO_ARRIVAL_MILLIS)
  if (index < arrivals) {
    return { part: 'arrival', index, at: sinceOpening - index * INTRO_ARRIVAL_MILLIS }
  }
  return { part: 'closing', at: sinceOpening - arrivals * INTRO_ARRIVAL_MILLIS }
}
