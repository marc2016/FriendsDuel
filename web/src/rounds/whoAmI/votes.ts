import type { WhoAmIVote } from '@/generated/messages'

export const VOTE_NAMES: Record<WhoAmIVote, string> = {
  YES: 'Ja',
  NO: 'Nein',
  DONT_KNOW: 'Weiß nicht',
}

// The position of a vote here is its choice number on the server.
export const VOTES_IN_ORDER: WhoAmIVote[] = ['YES', 'NO', 'DONT_KNOW']
