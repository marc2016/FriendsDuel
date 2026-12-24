import { Button } from '@/components/ui/button'
import type { PauseView, TeamView } from '@/generated/messages'

type PauseNoticeProps = {
  pause: PauseView
  teams: TeamView[]
  // Only for the room admin: after a question the show goes on once they press "Weiter" here.
  onMoveOn?: () => void
}

export function PauseNotice({ pause, teams, onMoveOn }: PauseNoticeProps) {
  if (pause.standings && onMoveOn) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-gold bg-card px-4 py-3 text-center">
        <p role="status" className="font-semibold text-gold">
          Alle haben das Ergebnis gesehen? Dann geht es mit „Weiter“ weiter.
        </p>
        <Button onClick={onMoveOn}>Weiter</Button>
      </div>
    )
  }
  if (pause.standings) {
    return (
      <p
        role="status"
        className="rounded-lg border border-gold bg-card px-4 py-3 text-center font-semibold text-gold"
      >
        {waitingForTheRoomAdmin(teams)}
      </p>
    )
  }
  return (
    <p
      role="status"
      className="rounded-lg border border-gold bg-card px-4 py-3 text-center font-semibold text-gold"
    >
      {pause.intro ? 'Die Gäste ziehen ein. Gleich geht es los.' : pauseSentence(pause, teams)}
    </p>
  )
}

/** That the evening is paused, and which team it waits for. */
export function pauseSentence(pause: PauseView, teams: TeamView[]) {
  const missing = teams
    .filter((team) => pause.missingTeams.includes(team.id))
    .map((team) => `Team ${team.name}`)
  if (missing.length === 0) return 'Das Spiel ist angehalten.'
  const whoIsMissing = `${missing.join(' und ')} ${missing.length > 1 ? 'fehlen' : 'fehlt'}`
  return pause.forMissingTeam
    ? `Das Spiel ist angehalten, weil ${whoIsMissing}.`
    : `Das Spiel ist angehalten. ${whoIsMissing}.`
}

/** What every screen says while the show waits for the room admin to press "Weiter". */
export function waitingForTheRoomAdmin(teams: TeamView[]) {
  const admin = teams.flatMap((team) => team.players).find((player) => player.admin)
  return admin
    ? `Gleich geht's weiter: ${admin.nickname} (Raum-Admin) drückt „Weiter“.`
    : "Gleich geht's weiter."
}
