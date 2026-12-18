import type { PauseView, TeamView } from '@/generated/messages'

type PauseNoticeProps = {
  pause: PauseView
  teams: TeamView[]
}

export function PauseNotice({ pause, teams }: PauseNoticeProps) {
  const missing = teams
    .filter((team) => pause.missingTeams.includes(team.id))
    .map((team) => `Team ${team.name}`)
  const whoIsMissing = `${missing.join(' und ')} ${missing.length > 1 ? 'fehlen' : 'fehlt'}`

  return (
    <p
      role="status"
      className="rounded-lg border border-gold bg-card px-4 py-3 text-center font-semibold text-gold"
    >
      {pause.intro
        ? 'Die Gäste ziehen ein. Gleich geht es los.'
        : missing.length === 0
          ? 'Das Spiel ist angehalten.'
          : pause.forMissingTeam
            ? `Das Spiel ist angehalten, weil ${whoIsMissing}.`
            : `Das Spiel ist angehalten. ${whoIsMissing}.`}
    </p>
  )
}
