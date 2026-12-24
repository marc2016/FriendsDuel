import type {
  PictureWhispersChain,
  PictureWhispersShownStep,
  PictureWhispersView,
} from '@/generated/messages'

/** What happens right now, for everyone to read. */
export function headline({ phase, chain }: PictureWhispersView) {
  switch (phase) {
    case 'CHOOSING':
      return 'Sucht euch einen Satz aus!'
    case 'PASSING':
      return 'Zeichnen und beschreiben!'
    case 'SHOWING':
      return 'So hat sich der Satz verändert'
    case 'VOTING':
      return 'Welcher Schritt ist am lustigsten?'
    case 'RESULT':
      return mostVotes(chain) > 0 ? 'Das war am lustigsten!' : 'Keine Stimmen für diese Kette'
    case 'OVER':
      return 'Die Stille Post ist angekommen.'
  }
}

/** The most votes of a step, 0 while the votes are secret or if there are none. */
export function mostVotes(chain: PictureWhispersChain | null) {
  return Math.max(0, ...(chain?.steps ?? []).map(({ votes }) => votes ?? 0))
}

export function votesText(votes: number) {
  return votes === 1 ? '1 Stimme' : `${votes} Stimmen`
}

export function captionOf(step: PictureWhispersShownStep, number: number) {
  if (number === 1) {
    return `${step.player} beginnt mit`
  }
  return step.strokes ? step.player : `${step.player} schreibt`
}

export function chainNumber({ number, count }: PictureWhispersChain) {
  return `Kette ${number} von ${count}`
}
