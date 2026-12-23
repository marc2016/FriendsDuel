import type { RoomView, TeamView } from '@/generated/messages'

/** The lamps at the desk of a team during the vote: lit for everyone who is done. */
export function voteLamps(room: RoomView, team: TeamView): Record<string, boolean> | undefined {
  const vote = room.vote!
  if (vote.closed) return undefined
  return Object.fromEntries(
    team.players
      .filter((player) => player.connected && !player.bot)
      .map(({ nickname }) => [nickname, vote.done.includes(nickname)]),
  )
}
