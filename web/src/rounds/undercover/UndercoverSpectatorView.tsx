import type { CSSProperties } from 'react'
import { WallCaption } from '@/components/stage/WallTexts'
import type { UndercoverReveal, UndercoverView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'
import { guessText, outcomeText } from '@/rounds/undercover/Reveal'
import { asVote, TEAM_NAMES } from '@/rounds/undercover/teams'
import { useLatestEffect } from '@/rounds/undercover/undercoverEffects'

export function UndercoverSpectatorView({ content }: SpectatorViewProps) {
  const view = content as UndercoverView
  if (view.passCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[5cqmin]">
        Undercover braucht mindestens 4 Spieler und Wortpaare im Katalog.
      </p>
    )
  }
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin] wide-wall:px-[3cqmin] wide-wall:py-[1cqmin]">
      <WallCaption>
        Wortpaar {view.passNumber} von {view.passCount}
        {view.clueRound !== null && ` · Hinweisrunde ${view.clueRound} von ${view.clueRounds}`}
      </WallCaption>
      <Headline view={view} />
      {view.reveal ? (
        <SpectatorReveal reveal={view.reveal} />
      ) : view.suspense ? (
        <UncoveredAnswers suspense={view.suspense} label="Stimmen" shown={asVote} large />
      ) : (
        <PlayerGrid view={view} />
      )}
    </div>
  )
}

function Headline({ view }: { view: UndercoverView }) {
  const unmasked = useLatestEffect('unmasked')
  const text = {
    reading: 'Merkt euch euer Wort!',
    clue: `${view.atClue} gibt einen Hinweis`,
    voting: 'Wer ist der Spion? Stimmt ab!',
    suspense: 'Wen habt ihr im Verdacht?',
    guessing: `${view.unmasked} ist entlarvt! Errät der Spion das Wort der Mehrheit?`,
    revealing: null,
    over: null,
  }[view.phase]
  if (text === null) {
    return null
  }
  return (
    <h2
      key={view.phase === 'guessing' ? `guessing-${unmasked?.id}` : view.phase}
      className={cn(
        'panel shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display text-[5cqmin] leading-[1.15] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:text-[8.5cqmin] wide-wall:shadow-none wrap-anywhere text-foreground',
        view.phase === 'guessing' && 'panel-lit motion-safe:animate-pop',
      )}
    >
      {text}
    </h2>
  )
}

function PlayerGrid({ view }: { view: UndercoverView }) {
  const clueGiven = useLatestEffect('clueGiven')
  const voted = useLatestEffect('voted')
  const columns = Math.min(4, Math.max(2, view.players.length <= 4 ? view.players.length : 4))
  const rows = Math.ceil(view.players.length / columns)
  const size = rows <= 1 ? 3.6 : rows === 2 ? 3 : 2.4
  // The broad wall is less high: the letters fill it, however many clues there are.
  const broadSize = Math.min(6, 60 / (rows * (3 + 2.1 * Math.max(1, view.clues.length))))
  return (
    <ol
      aria-label="Spieler und Hinweise"
      className="grid min-h-0 flex-1 content-center gap-[1.6cqmin] text-(length:--size) wide-wall:text-(length:--broad-size)"
      style={
        {
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          '--size': `${size}cqmin`,
          '--broad-size': `${broadSize}cqmin`,
        } as CSSProperties
      }
    >
      {view.players.map(({ nickname, team }) => {
        const atClue = view.atClue === nickname
        const hasVoted = view.voted.includes(nickname)
        const clues = view.clues.map(
          (round) => round.find((clue) => clue.nickname === nickname) ?? null,
        )
        const lastClueIsNew =
          clueGiven?.effect.player === nickname &&
          clues.some((clue) => clue?.text === clueGiven.effect.text)
        return (
          <li
            key={nickname}
            data-team={team}
            className={cn(
              'flex min-w-0 flex-col gap-[0.4em] rounded-[1.4cqmin] p-[0.6em]',
              atClue ? 'panel-lit' : 'panel-quiet',
            )}
          >
            <p
              className={cn(
                'flex items-center justify-between gap-[0.4em] font-display text-[1.2em] tracking-wide uppercase',
                !atClue && TEAM_COLOURS[team].name,
              )}
            >
              <span className="truncate">{nickname}</span>
              {hasVoted && (
                <span
                  key={voted?.effect.player === nickname ? voted.id : 'voted'}
                  className="text-gold motion-safe:animate-pop"
                >
                  <span aria-hidden>✓</span>
                  <span className="sr-only">hat abgestimmt</span>
                </span>
              )}
            </p>
            <ol className="flex flex-col gap-[0.3em]">
              {clues.map((clue, round) => (
                <li
                  key={round}
                  className={cn(
                    'panel rounded-[0.8cqmin] px-[0.5em] py-[0.2em] wrap-anywhere',
                    clue === null && 'opacity-40',
                    clue?.text === null && 'italic',
                    lastClueIsNew &&
                      round === clues.length - 1 &&
                      clue !== null &&
                      'motion-safe:animate-pop',
                  )}
                >
                  {clue === null ? '…' : (clue.text ?? 'kein Hinweis')}
                </li>
              ))}
            </ol>
          </li>
        )
      })}
    </ol>
  )
}

function SpectatorReveal({ reveal }: { reveal: UndercoverReveal }) {
  const accepted = useLatestEffect('guessAccepted')
  const guess = guessText(reveal)
  const votesFor = (nickname: string) =>
    reveal.votes.filter((vote) => vote.suspect === nickname).length
  const suspects = [...new Set(reveal.votes.map((vote) => vote.suspect))].sort(
    (a, b) => votesFor(b) - votesFor(a),
  )
  return (
    <section
      aria-label="Auflösung"
      className="panel m-auto flex min-h-0 w-full flex-col items-center justify-center gap-[2.4cqmin] rounded-[2cqmin] p-[3cqmin] motion-safe:animate-pop wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none"
    >
      <p className="font-display text-[6cqmin] leading-none wide-wall:text-[9cqmin] wrap-anywhere">
        <span className={TEAM_COLOURS[reveal.spyTeam].name}>{reveal.spy}</span> war der Spion
      </p>
      <div className="grid w-full grid-cols-2 gap-[2cqmin]">
        <div className="panel-quiet flex flex-col items-center gap-[0.6cqmin] rounded-[1.6cqmin] p-[2cqmin]">
          <p className="text-[2.4cqmin] wide-wall:text-[4.2cqmin] font-semibold tracking-[0.2em] uppercase">
            Wort der Mehrheit
          </p>
          <p className="font-display text-[7cqmin] leading-none wide-wall:text-[11cqmin] wrap-anywhere">
            {reveal.civilianWord}
          </p>
        </div>
        <div className="panel-lit flex flex-col items-center gap-[0.6cqmin] rounded-[1.6cqmin] p-[2cqmin]">
          <p className="text-[2.4cqmin] wide-wall:text-[4.2cqmin] font-semibold tracking-[0.2em] uppercase">
            Wort des Spions
          </p>
          <p className="font-display text-[7cqmin] leading-none wide-wall:text-[11cqmin] wrap-anywhere">
            {reveal.undercoverWord}
          </p>
        </div>
      </div>
      <p className="text-center text-[3cqmin] font-semibold wide-wall:text-[5cqmin]">
        {outcomeText(reveal)}
        {guess && ` ${guess}`}
      </p>
      {suspects.length > 0 && (
        <ul
          aria-label="Stimmen"
          className="flex flex-wrap justify-center gap-[1.2cqmin] text-[2.6cqmin] wide-wall:text-[4.2cqmin]"
        >
          {suspects.map((suspect) => (
            <li
              key={suspect}
              className={cn(
                'rounded-[1cqmin] px-[1.2cqmin] py-[0.4cqmin]',
                suspect === reveal.spy ? 'panel-lit' : 'panel-quiet',
              )}
            >
              {suspect}: {votesFor(suspect)} {votesFor(suspect) === 1 ? 'Stimme' : 'Stimmen'}
            </li>
          ))}
        </ul>
      )}
      <ul
        key={accepted?.id ?? 'points'}
        aria-label="Punkte des Wortpaars"
        className="flex gap-[3cqmin] font-display text-[4cqmin] wide-wall:text-[7cqmin] motion-safe:animate-pop"
      >
        {(['RED', 'BLUE'] as const).map((team) => (
          <li key={team} data-team={team} className={cn('show-number', TEAM_COLOURS[team].name)}>
            {TEAM_NAMES[team]} +{reveal.points[team] ?? 0}
          </li>
        ))}
      </ul>
    </section>
  )
}
