import type { SurveyBoardSuggestion } from '@/generated/messages'

export function Suggestions({ suggestions }: { suggestions: SurveyBoardSuggestion[] }) {
  return (
    <ul
      aria-label="Vorschläge"
      className="flex flex-col gap-1 md:flex-row md:flex-wrap md:justify-center md:gap-x-6"
    >
      {suggestions.map((suggestion, index) => (
        <li key={`${suggestion.player}-${index}`} className="wrap-anywhere">
          <span className="font-semibold">{suggestion.player}:</span> {suggestion.text}
        </li>
      ))}
    </ul>
  )
}
