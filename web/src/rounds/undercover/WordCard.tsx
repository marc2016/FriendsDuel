import { useState } from 'react'

/** The own word on the phone. Tapping hides and shows it; it starts shown after loading. */
export function WordCard({ word }: { word: string }) {
  const [hidden, setHidden] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={hidden}
      aria-label={hidden ? 'Dein Wort ist verdeckt, antippen zum Zeigen' : `Dein Wort: ${word}`}
      onClick={() => setHidden(!hidden)}
      className="panel-lit flex flex-col items-center gap-[0.25em] rounded-xl px-[1em] py-[0.75em] text-center md:mx-auto md:min-w-80 md:gap-0 md:py-[0.25em]"
    >
      <span className="text-[0.75em] font-semibold tracking-[0.2em] uppercase">Dein Wort</span>
      <span aria-hidden className="font-display text-[2em] leading-tight wrap-anywhere">
        {hidden ? '• • •' : word}
      </span>
      <span aria-hidden className="text-[0.75em]">
        {hidden ? 'Antippen zum Zeigen' : 'Antippen zum Verdecken'}
      </span>
    </button>
  )
}
