import type { PauseView, RoomView, TeamView } from '@/generated/messages'
import { SENTENCE_MILLIS, sentenceNumber } from './breakTimeline'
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

/** What the host says in the break. Every screen works out the same sentence from the same room. */
export function breakSentence(room: RoomView, pause: PauseView, serverNow: number) {
  if (pause.endsAt !== null) return GOODBYE
  const missing = room.teams.filter((team) => pause.missingTeams.includes(team.id))
  const number = sentenceNumber(pause, serverNow)
  // Every other sentence tells who is missing, so that nobody wonders what everyone waits for.
  if (missing.length > 0 && number % 2 === 0) return waitingFor(missing)
  if (number === 0) return WELCOME
  if (number === 1) return standingsSentence(room.match!.scores)
  return toAPlayer(room.teams, pause, number - 2)
}

function waitingFor(missing: TeamView[]) {
  const teams = missing.map((team) => `Team ${team.name}`).join(' und ')
  return `Wir warten noch auf ${teams}. Macht es euch so lange gemütlich!`
}

function toAPlayer(teams: TeamView[], pause: PauseView, number: number) {
  const guests = inTurns(teams)
  if (guests.length === 0) return WELCOME
  // Each break begins at another sentence and another player.
  const start = Math.floor(pause.since / SENTENCE_MILLIS)
  const { name, team } = guests[(start + number) % guests.length]
  // Replacing with a function keeps a $ in a nickname from being read as a replacement pattern.
  return BREAK_SENTENCES[(start + number) % BREAK_SENTENCES.length]
    .replace('{name}', () => name)
    .replace('{team}', () => team)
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
