// Every screen picks the sentence by the number of the round, so all of them show the same one.
export const ANNOUNCEMENT_SENTENCES = [
  'Weiter geht’s mit {game}!',
  'Bühne frei für {game}!',
  'Und jetzt: {game}! Viel Spaß dabei.',
  'Aufgepasst, als Nächstes spielen wir {game}!',
  'Macht euch bereit für {game}!',
  'Jetzt wird’s spannend: {game}!',
]

// Replacing with a function keeps a $ in the name from being read as a replacement pattern.
export function announcementSentence(roundNumber: number, game: string) {
  const sentence = ANNOUNCEMENT_SENTENCES[(roundNumber - 1) % ANNOUNCEMENT_SENTENCES.length]
  return sentence.replace('{game}', () => game)
}
