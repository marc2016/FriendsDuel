import type { CSSProperties } from 'react'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useAvatarMood, type EveningOutcome } from '@/avatar/moods'
import { Badge } from '@/components/Badge'
import { Trophy } from '@/components/Scoreboard'
import { PodiumSpotlight } from '@/components/stage/PodiumSpotlight'
import { ScoredGlow } from '@/components/stage/ScoredGlow'
import { LitPanel } from '@/components/LitPanel'
import { useShownPoints } from '@/components/useShownPoints'
import { WinnerSpotlight } from '@/components/WinnerSpotlight'
import { usePlayerEntered } from '@/connection/entrances'
import type { Avatar, PlayerView, Team, TeamScoreView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import type { FigureNote, FigureNotes } from '@/rounds/roundTypes'

const BOB_STEP_SECONDS = 0.7

type PodiumSize = 'hero' | 'match' | 'compact' | 'tv' | 'desk'

type PodiumLook = {
  least: number
  most: number
  nickname: string
  /** `null` leaves the badges out, so that the figures of both teams stand on one line. */
  badges: string
  desk: string
  title: string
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
  tv: {
    least: 2,
    most: 4,
    nickname: 'text-sm lg:text-lg',
    badges: 'flex-wrap justify-center text-xs lg:text-base',
    desk: 'pt-2 pb-1 lg:pt-4 lg:pb-3',
    title: 'text-xl lg:text-4xl',
  },
  // Behind the desk of the studio (see index.css): one row, the names on the front of the desk.
  desk: {
    least: 4,
    most: 12,
    nickname: 'text-sm lg:text-lg',
    badges: 'flex-wrap justify-center text-xs lg:text-base',
    desk: 'py-1',
    title: 'text-xl lg:text-4xl',
  },
}

// These stand in the studio, where a lamp beside each figure tells who is done.
const WITH_LAMPS: PodiumSize[] = ['tv', 'desk', 'hero']

// The figures shrink with their number until a row is full and the rest stand in a second row.
function figuresPerRow(players: number, size: PodiumSize) {
  const { least, most } = SIZES[size]
  return Math.min(Math.max(players, least), most)
}

const MOST_TEXTS_PER_ROW = 4

// Nickname and badges of a small team may reach beyond its small figures, up to a quarter of the
// podium; from five players on they keep to the width of their figure.
function textPerRow(players: number, size: PodiumSize) {
  if (size === 'desk') return Math.max(players, 1)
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
  /** Whether each player is done; a lamp beside the figure says so. */
  finished?: Record<string, boolean>
  /** What stands above the heads, and who has dropped out. */
  notes?: FigureNotes
  /** Two rows from three players on, so that the figures beside a tall wall are larger. */
  stacked?: boolean
  /** Places at the desk that wait for a player, shown as silhouettes. */
  freeSeats?: number
  /** The place of the player who lifts the trophy of the evening. */
  trophyAt?: number
}

export function TeamPodium({
  team,
  size,
  spotlit = [],
  winner = false,
  score,
  outcome,
  finished,
  notes,
  stacked = false,
  freeSeats = 0,
  trophyAt,
}: TeamPodiumProps) {
  const seats = team.players.length + freeSeats
  const inTwoRows = Math.min(Math.max(Math.ceil(seats / 2), SIZES[size].least), SIZES[size].most)
  const desk = (
    <div
      data-testid="podium-desk"
      className={cn('podium-desk', TEAM_COLOURS[team.id].glass, SIZES[size].desk)}
    >
      <h2 className={cn('title-band font-display uppercase', SIZES[size].title)}>{team.name}</h2>
      {score && <PodiumScore score={score} winner={winner} />}
      {score && <ScoredGlow team={team.id} />}
    </div>
  )
  const framedDesk = winner ? <LitPanel className="p-1">{desk}</LitPanel> : desk
  return (
    <section
      aria-label={`Team ${team.name}`}
      data-size={size}
      data-team={team.id}
      data-stage-part={size === 'desk' ? team.id : undefined}
      className={cn('@container flex min-w-0 flex-col', TEAM_COLOURS[team.id].team)}
    >
      {seats === 0 && (
        <p className="pb-2 text-center text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      {/* The seats of a row stretch to the tallest one and start with the figure, so the names of a
          row stand on one line, and badges below a name never lift it above its neighbours. */}
      <ul
        data-stacked={stacked || undefined}
        className="flex flex-wrap items-stretch justify-center gap-y-1"
        style={
          {
            '--figures-per-row': stacked ? inTwoRows : figuresPerRow(seats, size),
            '--text-per-row': stacked ? inTwoRows : textPerRow(seats, size),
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
            withLamp={WITH_LAMPS.includes(size)}
            done={finished?.[player.nickname]}
            note={notes && (notes[player.nickname] ?? {})}
            walksIn={size === 'desk'}
            trophy={place === trophyAt}
          />
        ))}
        {Array.from({ length: freeSeats }, (_, place) => (
          <FreeSeat key={place} nickname={SIZES[size].nickname} />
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
  /** The figure stands in the studio: a lamp tells that it is done, and it jumps for joy. */
  withLamp: boolean
  done?: boolean
  /** Set for everyone once one figure of the game may have a bubble, which keeps its place free. */
  note?: FigureNote
  /** A player who just entered walks to the place from the side of the team. */
  walksIn: boolean
  trophy: boolean
}

function PodiumSeat({
  player,
  team,
  place,
  spotlit,
  look,
  outcome,
  withLamp,
  done,
  note,
  walksIn,
  trophy,
}: PodiumSeatProps) {
  const entered = usePlayerEntered(player.nickname)
  const mood = useAvatarMood(player.nickname, team, outcome)
  const cheers = withLamp && mood === 'happy'
  return (
    <li
      style={{ '--avatar-bob-delay': `${-place * BOB_STEP_SECONDS}s` } as CSSProperties}
      className="flex w-[calc(100cqw/var(--text-per-row))] min-w-0 flex-col items-center gap-0.5 px-0.5"
    >
      {note && (
        <span className="figure-note">
          {note.says && (
            <span key={note.says} data-testid="figure-note" className="figure-note-bubble">
              {note.says}
            </span>
          )}
        </span>
      )}
      {/* The moving figure paints above static text, and contrast audits count its clipped clothes
          as covering the name below, so name and badges are lifted onto the same layer. */}
      <div
        className={cn(
          'podium-figure relative isolate w-[calc(100cqw/var(--figures-per-row)-0.25rem)] max-w-full',
          !player.connected && 'opacity-50',
          note?.out && 'opacity-40 grayscale',
          entered && walksIn && 'podium-walk-in',
        )}
      >
        {spotlit && <PodiumSpotlight />}
        <AvatarFigure
          avatar={player.avatar}
          team={team}
          name={player.nickname}
          mood={mood}
          motion={entered ? 'jump' : cheers ? 'cheer' : 'idle'}
          trophy={trophy}
        />
      </div>
      <div className="podium-seat-front relative flex w-full flex-1 flex-col items-center gap-0.5">
        {withLamp && done !== undefined && <DoneLamp lit={done} />}
        <span
          data-testid="nickname"
          data-spotlit={spotlit || undefined}
          title={player.nickname}
          className={cn(
            'relative line-clamp-2 max-w-full text-center font-medium wrap-anywhere',
            look.nickname,
          )}
        >
          {player.nickname}
        </span>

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
      </div>
    </li>
  )
}

const ANYBODY: Avatar = {
  build: 'MEDIUM',
  skin: 'TAN',
  hair: 'SHORT',
  hairColour: 'BROWN',
  top: 'TEE',
  topColour: 'TEAL',
  extras: [],
}

function FreeSeat({ nickname }: { nickname: string }) {
  return (
    <li
      aria-hidden="true"
      data-testid="free-seat"
      className="free-seat flex w-[calc(100cqw/var(--text-per-row))] min-w-0 flex-col items-center gap-0.5 px-0.5"
    >
      <div className="podium-figure w-[calc(100cqw/var(--figures-per-row)-0.25rem)] max-w-full">
        <AvatarFigure avatar={ANYBODY} name="" />
      </div>
      <div className="podium-seat-front flex w-full flex-1 flex-col items-center">
        <span className={cn('free-seat-label', nickname)}>frei</span>
      </div>
    </li>
  )
}

function DoneLamp({ lit }: { lit: boolean }) {
  return (
    <span
      role="img"
      aria-label={lit ? 'ist fertig' : 'ist noch dran'}
      data-testid="done-lamp"
      data-done={lit}
      className="done-lamp"
    />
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
