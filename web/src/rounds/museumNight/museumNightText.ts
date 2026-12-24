import type { MuseumNightEffectUnion, MuseumNightSettings, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export function otherTeam(team: Team): Team {
  return team === 'RED' ? 'BLUE' : 'RED'
}

export function summary({ halfSeconds, points }: MuseumNightSettings) {
  const pointsText = points === 1 ? '1 Punkt' : `${points} Punkte`
  return `${halfSeconds} s je Hälfte · ${pointsText} je Hälfte`
}

export function outText(out: number, total: number) {
  return `${out} von ${total} Bildern ${out === 1 ? 'ist' : 'sind'} draußen`
}

/** The same for the small screen of a phone. */
export function shortOutText(out: number, total: number) {
  return `${out} von ${total} geholt`
}

/** Room names begin with "Saal" or are "Kleiner Saal". */
export function inTheRoom(room: string) {
  return room === 'Kleiner Saal' ? 'im Kleinen Saal' : `im ${room}`
}

/** What just happened, for everybody to read. */
export function newsText(effect: MuseumNightEffectUnion) {
  switch (effect.type) {
    case 'alarmRaised':
      return `Alarm ${inTheRoom(effect.room)}!`
    case 'sneakerCaught':
      return `${effect.by} erwischt ${effect.player}!`
    case 'picturesOut':
      return effect.pictures === 1
        ? `${effect.player} bringt ein Bild hinaus!`
        : `${effect.player} bringt ${effect.pictures} Bilder hinaus!`
    case 'powerCut':
      return 'Stromausfall! Die Kameras sind aus.'
    default:
      return undefined
  }
}
