import type { TabooPreviousTurn } from '@/generated/messages'
import { DoneCards } from '@/rounds/taboo/DoneCards'
import { TEAM_NAMES, pointsText } from '@/rounds/taboo/texts'

export function PreviousTurn({ turn }: { turn: TabooPreviousTurn }) {
  return (
    <section aria-label="Voriger Zug" className="flex flex-col gap-2">
      <h3 className="font-bold wrap-anywhere">
        {turn.explainer} für Team {TEAM_NAMES[turn.team]}: {pointsText(turn.points)}
      </h3>
      <DoneCards
        label="Karten des vorigen Zugs"
        cards={turn.cards}
        className="two-columns-on-phones md:flex-row md:flex-wrap md:justify-center"
      />
    </section>
  )
}
