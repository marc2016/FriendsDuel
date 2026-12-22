import type { UndercoverReveal } from '@/generated/messages'
import { pointsOfBothTeams } from '@/rounds/undercover/teams'

export function guessText(reveal: UndercoverReveal) {
  if (!reveal.unmasked) {
    return null
  }
  if (reveal.guess === null) {
    return 'Kein Tipp abgegeben.'
  }
  const verdict = reveal.guessAccepted ? 'anerkannt' : reveal.guessRight ? 'richtig' : 'falsch'
  return `Tipp: ${reveal.guess} (${verdict})`
}

export function outcomeText(reveal: UndercoverReveal) {
  if (reveal.withoutPoints) {
    return 'Der Durchgang endet ohne Punkte.'
  }
  if (!reveal.unmasked) {
    return `${reveal.spy} wurde nicht entlarvt.`
  }
  return `${reveal.spy} wurde entlarvt.`
}

/** The reveal on the phone. */
export function Reveal({ reveal }: { reveal: UndercoverReveal }) {
  const guess = guessText(reveal)
  return (
    <section aria-label="Auflösung" className="flex flex-col gap-[0.5em] text-center">
      <p className="font-display text-[1.5em] wrap-anywhere">{reveal.spy} war der Spion</p>
      <dl className="grid grid-cols-2 gap-[0.5em]">
        <div className="panel-quiet rounded-lg px-[0.75em] py-[0.5em]">
          <dt className="text-[0.75em] font-semibold">Wort der Mehrheit</dt>
          <dd className="font-display text-[1.25em] wrap-anywhere">{reveal.civilianWord}</dd>
        </div>
        <div className="panel-lit rounded-lg px-[0.75em] py-[0.5em]">
          <dt className="text-[0.75em] font-semibold">Wort des Spions</dt>
          <dd className="font-display text-[1.25em] wrap-anywhere">{reveal.undercoverWord}</dd>
        </div>
      </dl>
      <p className="font-semibold">{outcomeText(reveal)}</p>
      {guess && <p className="font-semibold wrap-anywhere">{guess}</p>}
      <ul
        aria-label="Stimmen"
        className="flex flex-wrap justify-center gap-x-[1.5em] text-[0.875em]"
      >
        {reveal.votes.map((vote) => (
          <li key={vote.voter}>
            {vote.voter} → {vote.suspect}
          </li>
        ))}
      </ul>
      <p className="font-semibold">Punkte dieses Wortpaars: {pointsOfBothTeams(reveal.points)}</p>
    </section>
  )
}
