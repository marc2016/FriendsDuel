import type { TabooCardView } from '@/generated/messages'

/** The running card for the explainer and the guardians: the term and the five forbidden words. */
export function CardFace({ card }: { card: TabooCardView }) {
  return (
    <section
      aria-label="Karte"
      className="panel-lit flex flex-col items-stretch gap-[0.5em] rounded-xl px-[1em] py-[0.75em] text-center"
    >
      <span className="text-[0.75em] font-semibold tracking-[0.2em] uppercase">Begriff</span>
      <span className="font-display text-[2.25em] leading-tight wrap-anywhere">{card.term}</span>
      <span className="text-[0.75em] font-semibold tracking-[0.2em] text-destructive uppercase">
        Verboten
      </span>
      <ul
        aria-label="Verbotene Wörter"
        className="panel-quiet flex flex-col gap-[0.25em] rounded-lg border-2 border-destructive px-[0.75em] py-[0.5em] text-foreground"
      >
        {card.forbidden.map((word) => (
          <li key={word} className="text-[1.25em] font-bold wrap-anywhere">
            {word}
          </li>
        ))}
      </ul>
    </section>
  )
}
