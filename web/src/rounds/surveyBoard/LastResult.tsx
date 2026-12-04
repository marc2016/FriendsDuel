import type { SurveyBoardResult } from '@/generated/messages'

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

export function LastResult({ result }: { result: SurveyBoardResult | null }) {
  return (
    <p role="status" className="min-h-[1.5em] font-semibold wrap-anywhere">
      {result && `${result.player}: ${whatHappened(result)}`}
    </p>
  )
}
