// The server picks one of these by its place in the list, so the list keeps as many sentences as
// the server counts (Room.GREETING_SENTENCES), in this order.
export const GREETING_SENTENCES = [
  'Applaus für {name} aus Team {team}! Schön, dass du da bist.',
  'Hier kommt {name}! Team {team} jubelt schon.',
  'Herzlich willkommen, {name}! Team {team} hat Verstärkung bekommen.',
  'Bühne frei für {name} aus Team {team}!',
  'Da ist ja {name}! Team {team} freut sich auf dich.',
  'Einen großen Applaus für {name}, das neue Ass von Team {team}!',
  'Guten Abend, {name}! Heute spielst du für Team {team}.',
  '{name} ist im Studio! Team {team}, das wird ein schöner Abend.',
  'Schön, dich zu sehen, {name}! Team {team} zählt auf dich.',
  'Und hier ist {name}, frisch gestylt für Team {team}!',
  'Willkommen im Studio, {name}! Team {team} ist bereit.',
  'Ein Hoch auf {name} aus Team {team}! Viel Spaß heute Abend.',
]

// Replacing with a function keeps a $ in a nickname from being read as a replacement pattern.
export function greetingSentence(number: number, nickname: string, teamName: string) {
  return GREETING_SENTENCES[number]
    .replace('{name}', () => nickname)
    .replace('{team}', () => teamName)
}
