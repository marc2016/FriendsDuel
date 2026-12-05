import type { SurveyBoardResult } from '@/generated/messages'
import { cn } from '@/lib/utils'

function whatHappened({ input, outcome, position, text, points }: SurveyBoardResult) {
  switch (outcome) {
    case 'HIT':
      return `„${input}“ – Platz ${position} „${text}“ mit ${points} Punkten`
    case 'MISS':
      return `„${input}“ – nicht auf dem Brett`
    case 'STRIKE':
      return `„${input}“ – Strike`
    case 'TIME_UP':
      return 'Zeit abgelaufen'
    case 'ALREADY_REVEALED':
      return `„${input}“ – schon aufgedeckt (Platz ${position})`
    case 'ACCEPTED':
      return `„${input}“ – vom Raum-Admin anerkannt: Platz ${position} „${text}“ mit ${points} Punkten`
  }
}

export function LastResult({
  result,
  className = 'min-h-[1.5em] font-semibold wrap-anywhere',
}: {
  result: SurveyBoardResult | null
  className?: string
}) {
  return (
    <p role="status" data-outcome={result?.outcome} className={cn(className)}>
      {result && `${result.player}: ${whatHappened(result)}`}
    </p>
  )
}
