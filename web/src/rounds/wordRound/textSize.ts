const MOST_PLAYERS_IN_LARGE_TEXT = 4

export function textSizeFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? 'text-round-caption' : 'text-round-tile'
}

export function letterSpacingFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? undefined : 'tracking-wide'
}
