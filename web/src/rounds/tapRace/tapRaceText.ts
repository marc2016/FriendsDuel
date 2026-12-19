import type { Team, TapRaceLane, TapRaceSettings, TapRaceView } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const MODES: { value: string; name: string }[] = [
  { value: 'solo', name: 'Jeder für sich' },
  { value: 'relay', name: 'Team-Staffel' },
]

export function modeName(mode: string) {
  return MODES.find((each) => each.value === mode)?.name ?? mode
}

export function summary({ mode, heats, points }: TapRaceSettings) {
  const count = heats === 1 ? '1 Lauf' : `${heats} Läufe`
  return `${count} · ${modeName(mode)} · ${points === 1 ? '1 Punkt' : `${points} Punkte`}`
}

/** A lane is named after its player alone and after its team in the relay. */
export function laneName(lane: Pick<TapRaceLane, 'owner' | 'team'>, mode: string) {
  return mode === 'relay' ? TEAM_NAMES[lane.team] : lane.owner
}

export function heatLine(view: TapRaceView) {
  return `Lauf ${view.heat} von ${view.heats}`
}

export const HINT = 'Tippen, so schnell du kannst · Ziel bei 120 Tipps'

/** The average race points per player of a team so far, with one decimal. */
export function averageOf(view: TapRaceView, team: Team) {
  const points = view.standings.filter((each) => each.team === team).map((each) => each.points)
  if (points.length === 0) {
    return null
  }
  return points.reduce((sum, each) => sum + each, 0) / points.length
}

export function formatAverage(average: number | null) {
  return average === null
    ? '–'
    : average.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 0 })
}

export function winnersLine(winners: Team[]) {
  if (winners.length === 2) {
    return 'Unentschieden: beide Teams gewinnen'
  }
  if (winners.length === 1) {
    return `Team ${TEAM_NAMES[winners[0]]} gewinnt`
  }
  return 'Kein Team gewinnt'
}

/** Who runs a relay lane and who comes next, as "Rot: jetzt Anna, dann Ben". */
export function relayLine(lane: TapRaceLane) {
  if (lane.finished) {
    return `${TEAM_NAMES[lane.team]}: im Ziel`
  }
  if (!lane.runner) {
    return `${TEAM_NAMES[lane.team]}: niemand mehr da`
  }
  return `${TEAM_NAMES[lane.team]}: jetzt ${lane.runner}${lane.nextRunner ? `, dann ${lane.nextRunner}` : ''}`
}
