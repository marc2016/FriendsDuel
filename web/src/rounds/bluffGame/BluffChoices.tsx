import { Button } from '@/components/ui/button'
import type { BluffGameView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'

// More numbers than this have no room in the bar; the answers on the wall take the click as well.
const MOST_NUMBERS = 8

/** The numbers of the answers in the bar of a large screen, to vote without leaving it. */
export function BluffChoices({ content, allowedActions, act }: ChoicesProps) {
  const { ballot, phase } = content as BluffGameView
  if (phase !== 'voting' || !allowedActions.includes('SUGGEST')) {
    return null
  }
  return (
    <div className="flex items-center gap-2">
      <p>Was stimmt?</p>
      {ballot.length <= MOST_NUMBERS &&
        ballot.map(({ number, text, own }) => (
          <Button
            key={number}
            variant="secondary"
            disabled={own}
            aria-label={`Für Antwort ${number} stimmen: ${text}`}
            onClick={() => act('SUGGEST', { choice: number })}
          >
            {number}
          </Button>
        ))}
    </div>
  )
}
