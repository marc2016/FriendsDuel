import { useMemo } from 'react'
import type { TeamView } from '@/generated/messages'
import { HostFigure } from '@/looks/host/HostFigure'
import type { BreakView } from '@/looks/studioBreak/BreakPicture'
import { Guest, guestsOnSofas } from './SoftGuests'
import { HOST_SIZE, SoftStudio } from './SoftStudio'

const HOST_FLOOR = 140
const HOST = <HostFigure />

/** The greeting on the sofas of Trickfilm; the host walks over whenever `host` changes. */
export function SoftSofaPicture({
  teams,
  view,
  host,
  waving,
}: {
  teams: TeamView[]
  view: BreakView
  host: number
  waving?: string
}) {
  const guests = useMemo(
    () =>
      guestsOnSofas(teams, (player, team) => (
        <Guest player={player} team={team} mood={player.nickname === waving ? 'happy' : 'idle'} />
      )),
    [teams, waving],
  )
  return (
    <SoftStudio
      pace="walk"
      camera={view.shots.talk}
      view={view}
      seated={guests}
      standing={[{ id: 'host ', figure: HOST, at: { x: host, y: HOST_FLOOR }, size: HOST_SIZE }]}
      applause={waving !== undefined}
    />
  )
}
