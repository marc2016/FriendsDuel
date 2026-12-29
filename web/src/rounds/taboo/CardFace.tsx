import type { TabooCardView } from '@/generated/messages'

/** The running card for the explainer and the guardians: the term and the five forbidden words. */
export function CardFace({ card }: { card: TabooCardView }) {
  return (
    <section
      aria-label="Karte"
      className="panel-lit flex flex-col items-stretch gap-[0.5em] rounded-xl px-[1em] py-[0.75em] text-center sideways:gap-[0.125em] sideways:py-[0.375em] md:mx-auto md:w-full md:max-w-3xl md:gap-[0.25em] md:py-[0.5em]"
    >
      <span className="text-[0.75em] font-semibold tracking-[0.2em] uppercase">Begriff</span>
      <span className="font-display text-[2.25em] leading-tight sideways:text-[1.625em] wrap-anywhere">
        {card.term}
      </span>
      <span className="text-[0.75em] font-semibold tracking-[0.2em] text-destructive uppercase">
        Verboten
      </span>
      <ul
        aria-label="Verbotene Wörter"
        className="panel-quiet in-a-row-on-tight-phones flex flex-col gap-x-[1.5em] gap-y-[0.25em] md:flex-row md:flex-wrap md:justify-center rounded-lg border-2 border-destructive px-[0.75em] py-[0.5em] text-foreground sideways:py-[0.125em]"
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
