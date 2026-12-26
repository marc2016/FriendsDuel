import type { RoomView, TeamView } from '@/generated/messages'
import { SENTENCE_MILLIS, sentenceNumber, type BreakPause } from './breakTimeline'
import { standingsSentence } from '@/looks/host/standings'

// What the host says to one player after the other; {name} is the player, {team} the own team.
export const BREAK_SENTENCES = [
  '{name}, was war heute deine beste Antwort?',
  '{name}, wer aus Team {team} ist heute in Bestform?',
  'Ein Blick zu {name}: Die Haltung auf dem Sofa ist schon mal preisverdächtig.',
  '{name}, dein Glücksbringer für den Rest des Abends?',
  'Wer holt Getränke? {name} schaut gerade so hilfsbereit.',
  '{name}, verrätst du uns die Taktik von Team {team}? Bleibt auch unter uns.',
  'Applaus für {name}! Einfach mal so.',
  '{name}, welches Spiel soll heute unbedingt noch kommen?',
  'Kurze Lockerungsübung: {name} macht vor, alle machen mit!',
  '{name}, wie fühlt sich das Sofa an? Wir haben es extra ausgeklopft.',
  'Das Publikum möchte wissen: {name}, süß oder salzig?',
  '{name}, wen aus dem anderen Team würdest du sofort abwerben?',
  'Ich sehe, {name} macht sich schon wieder warm. Vorbildlich!',
  '{name}, ein Wort an die Fans von Team {team}?',
  'Falls jemand Knabberzeug sucht: {name} weiß bestimmt, wo es steht.',
  '{name}, was machst du mit dem Pokal, wenn Team {team} gewinnt?',
]

const WELCOME = 'Kleine Pause! Kommt alle mit aufs Sofa.'
const GOODBYE = 'Weiter geht’s! Alle zurück an die Plätze.'

export type HostLine = {
  says: string
  /** The guest whom the host talks to; a line to everyone has none. */
  to?: string
}

/** What the host says in the break. Every screen works out the same line from the same room. */
export function breakLine(room: RoomView, pause: BreakPause, serverNow: number): HostLine {
  if (pause.endsAt !== null) return { says: GOODBYE }
  return numberedLine(room, pause, sentenceNumber(pause, serverNow))
}

/** The line of the host with this number, counted from 0 at the start of the break. */
export function numberedLine(room: RoomView, pause: BreakPause, number: number): HostLine {
  const missing = room.teams.filter((team) => pause.missingTeams.includes(team.id))
  // Every other sentence tells who is missing, so that nobody wonders what everyone waits for.
  if (missing.length > 0 && number % 2 === 0) return { says: waitingFor(missing) }
  if (number === 0) return { says: WELCOME }
  if (number === 1) return { says: standingsSentence(room.match!.scores) }
  return toAPlayer(room.teams, pause, number - 2)
}

function waitingFor(missing: TeamView[]) {
  const teams = missing.map((team) => `Team ${team.name}`).join(' und ')
  return `Wir warten noch auf ${teams}. Macht es euch so lange gemütlich!`
}

function toAPlayer(teams: TeamView[], pause: BreakPause, number: number): HostLine {
  const guests = inTurns(teams)
  if (guests.length === 0) return { says: WELCOME }
  // Each break begins at another sentence and another player.
  const start = Math.floor(pause.since / SENTENCE_MILLIS)
  const { name, team } = guests[(start + number) % guests.length]
  // Replacing with a function keeps a $ in a nickname from being read as a replacement pattern.
  const says = BREAK_SENTENCES[(start + number) % BREAK_SENTENCES.length]
    .replace('{name}', () => name)
    .replace('{team}', () => team)
  return { says, to: name }
}

// The guests on both sofas, one team after the other, player by player.
function inTurns(teams: TeamView[]) {
  const seated = teams.map((team) =>
    team.players
      .filter((player) => player.connected)
      .map((player) => ({ name: player.nickname, team: team.name })),
  )
  const most = Math.max(...seated.map((guests) => guests.length))
  return Array.from({ length: most }, (_, place) =>
    seated.flatMap((guests) => guests.slice(place, place + 1)),
  ).flat()
}
