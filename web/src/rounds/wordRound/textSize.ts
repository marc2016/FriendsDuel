const MOST_PLAYERS_IN_LARGE_TEXT = 4

export function textSizeFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? 'text-round-caption' : 'text-round-tile'
}

export function letterSpacingFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? undefined : 'tracking-wide'
}

/** The rows of a broad, low wall are so low that a long category fits on two lines only in smaller text. */
export function categorySizeFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? undefined : 'wide-wall:text-[0.8em]'
}

export function likelyAnswersShownFor(players: number, likely: string[]) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? likely.slice(0, 1) : likely
}
