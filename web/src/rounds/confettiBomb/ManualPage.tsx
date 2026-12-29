import type { ReactNode } from 'react'
import type { BombColour, BombPage } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { COLOUR_BACKGROUNDS } from '@/rounds/confettiBomb/bombColours'
import { BombGlyphSign } from '@/rounds/confettiBomb/BombGlyphSign'
import { COLOUR_NAMES, KIND_NAMES } from '@/rounds/confettiBomb/confettiBombText'

const HOW_TO: Record<BombPage['kind'], string> = {
  WIRES: 'Nur ein Draht ist richtig. Stimmen mehrere Regeln, gilt die mit der kleinsten Nummer.',
  SYMBOLS: 'Vier Zeichen, von der kleinsten zur größten Zahl drücken.',
  BUTTON:
    'Knopf gedrückt halten. Zahl der Lampe plus Zahl des Worts: Loslassen, wenn die Uhr auf diese Ziffer endet.',
  LIGHTS: 'Für jedes Licht eine andere Farbe drücken. Es kommt auf seine Stelle an.',
}

/** A page of the manual, sized by the font size around it. */
export function ManualPage({ page, howTo = true }: { page: BombPage; howTo?: boolean }) {
  return (
    <article
      aria-label={`Anleitung: ${KIND_NAMES[page.kind]}`}
      data-stage-spot="manual"
      className="mx-auto w-full max-w-[26em] sideways:max-w-none border-l-[0.7em] border-bomb-paper-ink/40 bg-bomb-paper p-[0.7em] text-left text-bomb-paper-ink"
    >
      <h3 className="flex justify-between gap-2 border-b-2 border-bomb-paper-ink/50 font-display text-[1.15em]">
        <span>{KIND_NAMES[page.kind]}</span>
        <span className="text-bomb-paper-accent">Seite {page.module}</span>
      </h3>
      {howTo && <p className="py-[0.4em]">{HOW_TO[page.kind]}</p>}
      <Entries page={page} />
    </article>
  )
}

function Entries({ page }: { page: BombPage }) {
  switch (page.kind) {
    case 'WIRES':
      return (
        <ul className="flex flex-col gap-[0.4em] pt-[0.3em]">
          {page.wireRules.map(({ number, when, then }) => (
            <li key={number} className="grid grid-cols-[1.6em_minmax(0,1fr)]">
              <span className="font-display text-[1.15em]">{number}</span>
              <span>
                <span className="block text-bomb-paper-accent">{when}</span>
                {then}
              </span>
            </li>
          ))}
        </ul>
      )
    case 'SYMBOLS':
      return (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(5em,1fr))] gap-[0.5em] pt-[0.3em]">
          {page.symbols.map(({ glyph, number }) => (
            <li key={glyph} className="flex items-center gap-[0.4em]">
              <BombGlyphSign glyph={glyph} className="size-[2.2em] shrink-0" />
              <span className="font-display text-[1.3em] text-bomb-paper-accent">{number}</span>
            </li>
          ))}
        </ul>
      )
    case 'BUTTON':
      return (
        <ul className="grid grid-cols-2 gap-x-[1em] gap-y-[0.35em] pt-[0.3em]">
          {page.lamps.map(({ lamp, number }) => (
            <li key={lamp} className="flex items-center justify-between gap-1">
              <Chip colour={lamp} /> <Figure>{number}</Figure>
            </li>
          ))}
          {page.words.map(({ word, number }) => (
            <li key={word} className="flex items-center justify-between gap-1">
              <span>„{word}“</span> <Figure>+{number}</Figure>
            </li>
          ))}
        </ul>
      )
    case 'LIGHTS':
      return [true, false].map((odd) => {
        const rules = page.lights.filter((rule) => rule.odd === odd)
        const places = odd ? 'Stelle 1, 3 und 5' : 'Stelle 2 und 4'
        return (
          rules.length > 0 && (
            <section key={places} aria-label={places} className="pt-[0.4em]">
              <h4 className="text-bomb-paper-accent">{places}</h4>
              <ul className="grid grid-cols-2 gap-[0.35em]">
                {/* At the end of the round the same light may stand here twice. */}
                {rules.map(({ light, press }, index) => (
                  <li key={index}>
                    <Chip colour={light} /> → <Chip colour={press} />
                  </li>
                ))}
              </ul>
            </section>
          )
        )
      })
  }
}

function Chip({ colour }: { colour: BombColour }) {
  return (
    <span className={cn('px-[0.3em] text-ink', COLOUR_BACKGROUNDS[colour])}>
      {COLOUR_NAMES[colour]}
    </span>
  )
}

function Figure({ children }: { children: ReactNode }) {
  return <span className="font-display text-[1.2em] text-bomb-paper-accent">{children}</span>
}
