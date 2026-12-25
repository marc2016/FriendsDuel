const MOST_PLAYERS_IN_LARGE_TEXT = 4
const MOST_CATEGORIES_IN_LARGE_TEXT = 5

export function textSizeFor(players: number) {
  return players > MOST_PLAYERS_IN_LARGE_TEXT ? 'text-round-caption' : 'text-round-tile'
}

/**
 * With many categories the rows of a broad, low wall are too low for an answer on two lines and
 * its points below in large text.
 */
export function answerSizeFor(categories: number) {
  return categories > MOST_CATEGORIES_IN_LARGE_TEXT
    ? 'wide-wall:text-[max(3.6cqmin,0.875rem)] wide-wall:pb-[0.4cqmin]'
    : undefined
}

/** A smaller letter in the header leaves its height to the rows. */
export function letterSizeFor(categories: number) {
  return categories > MOST_CATEGORIES_IN_LARGE_TEXT
    ? 'wide-wall:size-[7cqmin] wide-wall:text-round-tile'
    : 'wide-wall:size-[9cqmin]'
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
