import type {
  WhoAmIAnswer,
  WhoAmICounts,
  WhoAmIEntry,
  WhoAmITurn,
  WhoAmIVote,
} from '@/generated/messages'
import { VOTE_NAMES, VOTES_IN_ORDER } from '@/rounds/whoAmI/votes'

const COUNTS: Record<WhoAmIVote, keyof WhoAmICounts> = {
  YES: 'yes',
  NO: 'no',
  DONT_KNOW: 'dontKnow',
}

function guessResult(correct: boolean | null) {
  if (correct === null) {
    return 'ohne Antwort'
  }
  return correct ? 'richtig' : 'falsch'
}

function answerText(answer: WhoAmIAnswer, counts: WhoAmICounts) {
  if (answer === 'UNCLEAR') {
    const each = VOTES_IN_ORDER.map((vote) => `${VOTE_NAMES[vote]} ${counts[COUNTS[vote]]}`)
    return `unklar (${each.join(' · ')})`
  }
  return `${VOTE_NAMES[answer]} (${counts[COUNTS[answer]]})`
}

export function entryText({ kind, text, answer, counts, correct }: WhoAmIEntry) {
  if (kind === 'TIME_UP') {
    return 'Zeit abgelaufen'
  }
  if (kind === 'GUESS') {
    return `Tipp: ${text} – ${guessResult(correct)}`
  }
  const asked = kind === 'SPOKEN_QUESTION' ? 'gesprochene Frage' : text
  return `${asked} – ${answer && counts ? answerText(answer, counts) : 'ohne Antwort'}`
}

export function questionText({ kind, text }: WhoAmITurn) {
  switch (kind) {
    case 'SPOKEN_QUESTION':
      return 'Gesprochene Frage'
    case 'GUESS':
      return `Ist es ‚${text}‘?`
    default:
      return text
  }
}
