import type { CSSProperties } from 'react'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useAvatarMood, type EveningOutcome } from '@/avatar/moods'
import { Badge } from '@/components/Badge'
import { Trophy } from '@/components/Scoreboard'
import { PodiumSpotlight } from '@/components/stage/PodiumSpotlight'
import { LitPanel } from '@/components/LitPanel'
import { useShownPoints } from '@/components/useShownPoints'
import { WinnerSpotlight } from '@/components/WinnerSpotlight'
import { usePlayerEntered } from '@/connection/entrances'
import type { PlayerView, Team, TeamScoreView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const BOB_STEP_SECONDS = 0.7

type PodiumSize = 'hero' | 'match' | 'compact' | 'tv' | 'floor' | 'floorCompact'

type PodiumLook = {
  least: number
  most: number
  nickname: string
  /** `null` leaves the badges out, so that the figures of both teams stand on one line. */
  badges: string | null
  desk: string
  title: string
  /** Keeps the figures from growing beyond the height of the window. */
  figure?: string
}

const SIZES: Record<PodiumSize, PodiumLook> = {
  hero: {
    least: 3,
    most: 6,
    nickname: 'text-base',
    badges: 'flex-col text-xs',
    desk: 'pt-3 pb-2',
    title: 'text-2xl',
  },
  // The own team beside a running game on a large screen: bigger figures than on a phone, yet small
  // enough that the page still fits a laptop without scrolling (issue 202).
  match: {
    least: 6,
    most: 10,
    nickname: 'text-sm',
    badges: 'flex-wrap justify-center text-xs *:py-0',
    desk: 'pt-2 pb-1',
    title: 'text-xl',
  },
  compact: {
    least: 8,
    most: 12,
    nickname: 'text-xs',
    badges: 'flex-wrap justify-center text-[0.625rem] *:py-0',
    desk: 'pt-1 pb-0.5',
    title: 'text-base',
  },
  // The teams on the floor below the panel of a round (issue 206): as large as the width allows, but
  // on a flat laptop window only as large as leaves room for the panel above.
  floor: {
    least: 4,
    most: 6,
    nickname: 'text-base',
    badges: null,
    desk: 'pt-2 pb-1',
    title: 'text-xl',
    figure: 'max-w-[min(100%,14.5dvh)]',
  },
  floorCompact: {
    least: 3,
    most: 6,
    nickname: 'text-sm',
    badges: null,
    desk: 'pt-1 pb-0.5',
    title: 'text-base',
    figure: 'max-w-[min(100%,13dvh)]',
  },
  tv: {
    least: 2,
    most: 4,
    nickname: 'text-sm lg:text-lg',
    badges: 'flex-wrap justify-center text-xs lg:text-base',
    desk: 'pt-2 pb-1 lg:pt-4 lg:pb-3',
    title: 'text-xl lg:text-4xl',
  },
}

// The figures shrink with their number until a row is full and the rest stand in a second row.
function figuresPerRow(players: number, size: PodiumSize) {
  const { least, most } = SIZES[size]
  return Math.min(Math.max(players, least), most)
}

const MOST_TEXTS_PER_ROW = 4

// Nickname and badges of a small team may reach beyond its small figures, up to a quarter of the
// podium; from five players on they keep to the width of their figure.
function textPerRow(players: number, size: PodiumSize) {
  const figures = figuresPerRow(players, size)
  return players <= MOST_TEXTS_PER_ROW ? Math.min(figures, MOST_TEXTS_PER_ROW) : figures
}

type TeamPodiumProps = {
  team: TeamView
  size: PodiumSize
  spotlit?: string[]
  winner?: boolean
  score?: TeamScoreView
  // Set while the result of the evening is shown.
  outcome?: EveningOutcome
  /** Whether each player is done; a bubble above the figure says so. */
  finished?: Record<string, boolean>
}

export function TeamPodium({
  team,
  size,
  spotlit = [],
  winner = false,
  score,
  outcome,
  finished,
}: TeamPodiumProps) {
  const desk = (
    <div
      data-testid="podium-desk"
      className={cn('podium-desk', TEAM_COLOURS[team.id].glass, SIZES[size].desk)}
    >
      <h2 className={cn('title-band font-display uppercase', SIZES[size].title)}>{team.name}</h2>
      {score && <PodiumScore score={score} winner={winner} />}
    </div>
  )
  const framedDesk = winner ? <LitPanel className="p-1">{desk}</LitPanel> : desk
  return (
    <section
      aria-label={`Team ${team.name}`}
      data-size={size}
      data-team={team.id}
      className={cn('@container flex min-w-0 flex-col', TEAM_COLOURS[team.id].team)}
    >
      {team.players.length === 0 && (
        <p className="pb-2 text-center text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      {/* The seats of a row stretch to the tallest one and start with the figure, so the names of a
          row stand on one line, and badges below a name never lift it above its neighbours. */}
      <ul
        className="flex flex-wrap items-stretch justify-center gap-y-1"
        style={
          {
            '--figures-per-row': figuresPerRow(team.players.length, size),
            '--text-per-row': textPerRow(team.players.length, size),
          } as CSSProperties
        }
      >
        {team.players.map((player, place) => (
          <PodiumSeat
            key={player.nickname}
            player={player}
            team={team.id}
            place={place}
            spotlit={spotlit.includes(player.nickname)}
            look={SIZES[size]}
            outcome={outcome}
            withBubble={finished !== undefined}
            done={finished?.[player.nickname]}
          />
        ))}
      </ul>
      <div
        role={score && 'group'}
        aria-label={score && `${score.name} ${score.points}`}
        className="relative"
      >
        <span data-testid="podium-riser" aria-hidden="true" className="podium-riser" />
        {score && winner && <WinnerSpotlight />}
        {framedDesk}
      </div>
    </section>
  )
}

function PodiumScore({ score, winner }: { score: TeamScoreView; winner: boolean }) {
  const { shownPoints, changeId } = useShownPoints(score.team, score.points)
  // The number shrinks with its digits until it fits the desk, up to five digits and a sign.
  const characters = Math.max(String(shownPoints).length, String(score.points).length)
  return (
    <p
      data-testid="podium-score"
      style={{ '--score-characters': characters } as CSSProperties}
      className={cn(
        'podium-score my-1 flex items-center justify-center gap-2 overflow-hidden px-3 font-display [--score-size:var(--text-4xl)] lg:my-3 lg:gap-4 lg:[--score-size:var(--text-8xl)]',
        winner && 'podium-score-winner',
      )}
    >
      {winner && <Trophy />}
      <span
        key={changeId ?? 'unchanged'}
        aria-hidden="true"
        className={cn(
          'show-number text-(--team-number)',
          changeId !== undefined && 'motion-safe:animate-pop',
        )}
      >
        {shownPoints}
      </span>
    </p>
  )
}

type PodiumSeatProps = {
  player: PlayerView
  team: Team
  place: number
  spotlit: boolean
  look: PodiumLook
  outcome?: EveningOutcome
  withBubble: boolean
  done?: boolean
}

function PodiumSeat({
  player,
  team,
  place,
  spotlit,
  look,
  outcome,
  withBubble,
  done,
}: PodiumSeatProps) {
  const entered = usePlayerEntered(player.nickname)
  const mood = useAvatarMood(player.nickname, team, outcome)
  return (
    <li
      style={{ '--avatar-bob-delay': `${-place * BOB_STEP_SECONDS}s` } as CSSProperties}
      className="flex w-[calc(100cqw/var(--text-per-row))] min-w-0 flex-col items-center gap-0.5 px-0.5"
    >
      {withBubble && <Bubble done={done} />}
      {/* The moving figure paints above static text, and contrast audits count its clipped clothes
          as covering the name below, so name and badges are lifted onto the same layer. */}
      <div
        className={cn(
          'relative isolate w-[calc(100cqw/var(--figures-per-row)-0.25rem)] max-w-full',
          look.figure,
          !player.connected && 'opacity-50',
        )}
      >
        {spotlit && <PodiumSpotlight />}
        <AvatarFigure
          avatar={player.avatar}
          team={team}
          name={player.nickname}
          mood={mood}
          motion={entered ? 'jump' : 'idle'}
        />
      </div>
      <span
        data-testid="nickname"
        data-spotlit={spotlit || (look.badges === null && player.self) || undefined}
        title={player.nickname}
        className={cn(
          'relative line-clamp-2 max-w-full text-center font-medium wrap-anywhere',
          look.nickname,
        )}
      >
        {player.nickname}
      </span>
      {look.badges === null && !player.connected && <span className="sr-only">Abwesend</span>}
      {look.badges !== null && (
        <span
          className={cn(
            'relative @container/seat flex w-full items-center gap-0.5 *:overflow-hidden *:text-[1em]',
            look.badges,
          )}
        >
          {player.bot && (
            <span data-testid="badge" className="rounded bg-bot px-1.5 py-0.5 text-xs text-ink">
              Bot
            </span>
          )}
          {player.self && <Badge>Du</Badge>}
          {player.admin && <Badge symbol={<Crown />}>Raum-Admin</Badge>}
          {!player.connected && <Badge symbol={<Unplugged />}>Abwesend</Badge>}
        </span>
      )}
    </li>
  )
}

// Without a part in the round a player has no bubble, but its place stays, so that all the figures of
// a row stand on one line.
function Bubble({ done }: { done?: boolean }) {
  if (done === undefined) {
    return <span aria-hidden="true" className="h-8" />
  }
  return (
    <span
      key={String(done)}
      data-testid="bubble"
      data-done={done}
      className={cn('speech-bubble', done && 'motion-safe:animate-pop')}
    >
      <span aria-hidden="true">{done ? '✓' : '…'}</span>
      <span className="sr-only">{done ? 'ist fertig' : 'ist noch dran'}</span>
    </span>
  )
}

function Crown() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.2em] fill-current">
      <path d="M2 6l5 5 5-7 5 7 5-5-2 13H4zm2 15h16v2H4z" />
    </svg>
  )
}

function Unplugged() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.2em] fill-none stroke-current stroke-2">
      <path d="M9 2v5m6-5v5M6 7h12v4a6 6 0 0 1-12 0zm6 10v5M3 3l18 18" />
    </svg>
  )
}
