/**
 * Everything the host can say aloud, by the name of its file under public/sounds/host. The files are
 * made from these texts by scripts/host-voice/generate.mjs; whoever changes a text makes its file
 * anew. Nicknames cannot be spoken ahead of time, so the greeting leaves them to the speech bubble.
 */
export const GREETING_VOICES = [
  'Applaus für Team {team}! Schön, dass du da bist.',
  'Und hier kommt der nächste Gast! Team {team} jubelt schon.',
  'Herzlich willkommen! Team {team} hat Verstärkung bekommen.',
  'Bühne frei für Team {team}!',
  'Da bist du ja! Team {team} freut sich auf dich.',
  'Einen großen Applaus für das neue Ass von Team {team}!',
  'Guten Abend! Heute spielst du für Team {team}.',
  'Willkommen im Studio! Team {team}, das wird ein schöner Abend.',
  'Schön, dich zu sehen! Team {team} zählt auf dich.',
  'Und hier: frisch gestylt für Team {team}!',
  'Willkommen im Studio! Team {team} ist bereit.',
  'Ein Hoch auf Team {team}! Viel Spaß heute Abend.',
]

/** The games by the id of their round type, spelled as they are spoken. */
export const SPOKEN_GAMES: Record<string, string> = {
  alienAlarm: 'Alien-Alarm',
  blindStopwatch: 'Blind-Stoppuhr',
  bluffGame: 'Bluff-Quiz',
  cardGolf: 'Kartengolf',
  colourSequence: 'Farbfolge',
  confettiBomb: 'Konfetti-Bombe',
  countryOutlines: 'Ländersache',
  drawingGuess: 'Zeichnen und Raten',
  estimationDuel: 'Schätzduell',
  hideAndSeek: 'Versteckspiel',
  hotPotato: 'Heiße Kartoffel',
  islandDuel: 'Insel-Duell',
  majorityGame: 'Mehrheit gewinnt',
  mapPin: 'Wo liegt das?',
  museumNight: 'Nacht im Museum',
  musicQuiz: 'Musikquiz',
  pictureWhispers: 'Stille Post',
  pictureZoom: 'Bildzoom',
  pixelRace: 'Pixel-Rennen',
  pixelSnakes: 'Pixel-Schlangen',
  posterRound: 'Filmplakate',
  quizCake: 'Quiztorte',
  reactionRound: 'Reaktionsrunde',
  sameWavelength: 'Gleiche Welle',
  snowballFight: 'Schneeballschlacht',
  sockHunt: 'Sockenjagd',
  stackingTower: 'Stapelturm',
  surveyBoard: 'Umfragebrett',
  taboo: 'Tabu',
  tapRace: 'Tipp-Rennen',
  timeline: 'Zeitstrahl',
  towerDefense: 'Turmverteidigung',
  undercover: 'Undercover',
  whoAmI: 'Wer bin ich?',
  wordRound: 'Stadt, Land, Fluss',
}

/** Short words when a team gets points. */
export const POINTS_VOICES = [
  'Punkte für Team {team}!',
  'Stark, Team {team}!',
  'Sehr gut! Das geht an Team {team}.',
]

const TEAMS = { RED: 'Rot', BLUE: 'Blau' }

function forEachTeam(key: string, sentence: string) {
  return Object.entries(TEAMS).map(([id, name]) => [
    `${key}-${id.toLowerCase()}`,
    sentence.replaceAll('{team}', name),
  ])
}

export const HOST_LINES: Record<string, string> = Object.fromEntries([
  ...GREETING_VOICES.flatMap((sentence, number) => forEachTeam(`greeting-${number}`, sentence)),
  ...Object.entries(SPOKEN_GAMES).map(([id, name]) => [
    `game-${id}`,
    `Als Nächstes: ${name}${name.endsWith('?') ? '' : '!'}`,
  ]),
  ...POINTS_VOICES.flatMap((sentence, number) => forEachTeam(`points-${number}`, sentence)),
  ['standings-tie', 'Gleichstand! Alles ist offen.'],
  ...forEachTeam('standings-close', 'Team {team} liegt vorn, aber es ist ganz knapp!'),
  ...forEachTeam('standings-ahead', 'Team {team} zieht davon!'),
  ['break-welcome', 'Kleine Pause! Kommt alle mit aufs Sofa.'],
  ['break-goodbye', 'Weiter geht’s! Alle zurück an die Plätze.'],
  ...forEachTeam(
    'break-waiting',
    'Wir warten noch auf Team {team}. Macht es euch so lange gemütlich!',
  ),
  ['farewell-tie', 'Zwei Sieger! Was für ein Abend!'],
  ...forEachTeam('farewell', 'Glückwunsch, Team {team}! Ihr gewinnt den Abend!'),
])
