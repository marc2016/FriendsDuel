import type { CSSProperties } from 'react'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { Badge } from '@/components/Badge'
import { PodiumSpotlight } from '@/components/stage/PodiumSpotlight'
import { StageLights } from '@/components/StageLights'
import { usePlayerEntered } from '@/connection/entrances'
import type { PlayerView, Team, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const DESKS: Record<Team, string> = { RED: 'podium-desk-red', BLUE: 'podium-desk-blue' }
const BOB_STEP_SECONDS = 0.7

type PodiumSize = 'hero' | 'compact'

const SIZES: Record<
  PodiumSize,
  { least: number; most: number; nickname: string; badges: string; desk: string; title: string }
> = {
  hero: {
    least: 3,
    most: 6,
    nickname: 'text-base',
    badges: 'flex-col',
    desk: 'pt-3 pb-2',
    title: 'text-2xl',
  },
  compact: {
    least: 8,
    most: 12,
    nickname: 'text-xs',
    badges: 'flex-wrap justify-center *:py-0 *:text-[0.625rem]',
    desk: 'pt-1 pb-0.5',
    title: 'text-base',
  },
}

// The figures shrink with their number until a row is full and the rest stand in a second row.
function figuresPerRow(players: number, size: PodiumSize) {
  const { least, most } = SIZES[size]
  return Math.min(Math.max(players, least), most)
}

type TeamPodiumProps = {
  team: TeamView
  size: PodiumSize
  spotlit?: string[]
  winner?: boolean
}

export function TeamPodium({ team, size, spotlit = [], winner = false }: TeamPodiumProps) {
  const desk = (
    <div
      data-testid="podium-desk"
      className={cn('podium-desk studio-outline', DESKS[team.id], SIZES[size].desk)}
    >
      <h2
        className={cn(
          'title-band font-display tracking-wide uppercase',
          SIZES[size].title,
          TEAM_COLOURS[team.id].name,
        )}
      >
        {team.name}
      </h2>
    </div>
  )
  return (
    <section
      aria-label={`Team ${team.name}`}
      data-size={size}
      className="@container flex min-w-0 flex-col"
    >
      {team.players.length === 0 && (
        <p className="pb-2 text-center text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      <ul
        className="flex flex-wrap items-end justify-center gap-y-1"
        style={{ '--figures-per-row': figuresPerRow(team.players.length, size) } as CSSProperties}
      >
        {team.players.map((player, place) => (
          <PodiumSeat
            key={player.nickname}
            player={player}
            team={team.id}
            place={place}
            spotlit={spotlit.includes(player.nickname)}
            look={SIZES[size]}
          />
        ))}
      </ul>
      {winner ? <StageLights className="p-1">{desk}</StageLights> : desk}
    </section>
  )
}

type PodiumSeatProps = {
  player: PlayerView
  team: Team
  place: number
  spotlit: boolean
  look: { nickname: string; badges: string }
}

function PodiumSeat({ player, team, place, spotlit, look }: PodiumSeatProps) {
  const entered = usePlayerEntered(player.nickname)
  return (
    <li
      style={{ '--avatar-bob-delay': `${-place * BOB_STEP_SECONDS}s` } as CSSProperties}
      className="flex w-[calc(100cqw/var(--figures-per-row))] min-w-0 flex-col items-center gap-0.5 px-0.5"
    >
      {/* The moving figure paints above static text, and contrast audits count its clipped clothes
          as covering the name below, so name and badges are lifted onto the same layer. */}
      <div className={cn('relative isolate w-full', !player.connected && 'opacity-50')}>
        {spotlit && <PodiumSpotlight />}
        <AvatarFigure
          avatar={player.avatar}
          team={team}
          name={player.nickname}
          motion={entered ? 'jump' : 'idle'}
        />
      </div>
      <span
        data-testid="nickname"
        className={cn('relative max-w-full truncate font-medium', look.nickname)}
      >
        {player.nickname}
      </span>
      <span
        className={cn(
          'relative flex max-w-full items-center gap-0.5 *:max-w-full *:truncate',
          look.badges,
        )}
      >
        {player.self && <Badge>Du</Badge>}
        {player.admin && <Badge>Raum-Admin</Badge>}
        {!player.connected && <Badge>Abwesend</Badge>}
      </span>
    </li>
  )
}
