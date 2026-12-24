import type { BotLevel } from '@/generated/messages'

export const BOT_LEVELS: Record<BotLevel, string> = {
  EASY: 'Leicht',
  MEDIUM: 'Mittel',
  HARD: 'Schwer',
  QUIZ_ACE: 'KI · Quiz-Ass',
  JOKER: 'KI · Spaßvogel',
  BLUFFER: 'KI · Bluffer',
}

export const RULE_LEVELS: BotLevel[] = ['EASY', 'MEDIUM', 'HARD']

// Thinking bots: a language model writes their questions, hints, bluffs and drawings, with a key of the room
// admin or set up by the site admin. They show only when there is one.
export const THINKING_LEVELS: { level: BotLevel; name: string; hint: string }[] = [
  { level: 'QUIZ_ACE', name: 'Quiz-Ass', hint: 'weiß viel, rät klug' },
  { level: 'JOKER', name: 'Spaßvogel', hint: 'albern, manchmal daneben' },
  { level: 'BLUFFER', name: 'Bluffer', hint: 'lügt gern und gut' },
]

export const thinks = (level: BotLevel) => THINKING_LEVELS.some((each) => each.level === level)
