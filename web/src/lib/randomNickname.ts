// Each animal with the ending its adjective takes: "Flinker Fuchs", "Flinke Eule".
const ANIMALS: [string, string][] = [
  ['Fuchs', 'er'],
  ['Dachs', 'er'],
  ['Otter', 'er'],
  ['Biber', 'er'],
  ['Pinguin', 'er'],
  ['Igel', 'er'],
  ['Panda', 'er'],
  ['Eule', 'e'],
  ['Robbe', 'e'],
  ['Katze', 'e'],
  ['Ente', 'e'],
  ['Biene', 'e'],
]

const ADJECTIVES = ['Flink', 'Klug', 'Fröhlich', 'Mutig', 'Lustig', 'Schnell', 'Wach', 'Munter']

/** Every nickname that can come up, such as "Flinker Fuchs". */
export const RANDOM_NICKNAMES = ADJECTIVES.flatMap((adjective) =>
  ANIMALS.map(([animal, ending]) => `${adjective}${ending} ${animal}`),
)

export function randomNickname() {
  return RANDOM_NICKNAMES[Math.floor(Math.random() * RANDOM_NICKNAMES.length)]
}
