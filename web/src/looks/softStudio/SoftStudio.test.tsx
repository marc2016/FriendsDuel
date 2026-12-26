import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type ShowMoment } from '@/connection/showMoments'
import type { MatchView, PauseView, RoomView } from '@/generated/messages'
import { LookContext } from '@/looks/lookContext'
import { BOTH_SOFAS, BreakPicture } from '@/looks/studioBreak/BreakPicture'
import { WALK_MILLIS } from '@/looks/studioBreak/breakTimeline'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { ANY_AVATAR } from '@/test/rooms'
import { guestSize } from './SoftStudio'

const player = (nickname: string) => ({
  bot: null,
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar: ANY_AVATAR,
})

const teams = [
  { id: 'RED' as const, name: 'Rot', players: [player('Anna'), player('Ben')] },
  { id: 'BLUE' as const, name: 'Blau', players: [player('Carla')] },
]

const roomIn = (phase: RoomView['phase']) =>
  ({ phase, teams, match: { pause: null, upcoming: null } as unknown as MatchView }) as RoomView

function showBackdrop(phase: RoomView['phase'], moments: ShowMoment[] = []) {
  render(
    <LookContext value="animated">
      <ShowMomentsContext value={moments.map((moment, id) => ({ id: id + 1, moment }))}>
        <StudioBackdrop room={roomIn(phase)} />
      </ShowMomentsContext>
    </LookContext>,
  )
  return screen.getByTestId('soft-studio')
}

const figuresIn = (studio: HTMLElement) => within(studio).queryAllByTestId('avatar-motion')

describe('the studio of Trickfilm', () => {
  it('stands behind a round as the backdrop of its look, with the camera on the game area', () => {
    const studio = showBackdrop('ROUND')

    const backdrop = screen.getByTestId('look-backdrop')
    expect(backdrop).toHaveAttribute('data-backdrop', 'animated')
    expect(backdrop).toHaveAttribute('data-shot', 'game')
    expect(screen.queryByTestId('studio-canvas')).not.toBeInTheDocument()
    expect(studio).toHaveStyle({
      transform: `translate(${(-340 / 620) * 100}%, ${(-12 / 180) * 100}%)`,
    })
    expect(figuresIn(studio)).toHaveLength(0)
  })

  it('shows everyone on the sofas while the next game is open', () => {
    const studio = showBackdrop('ROUND_BREAK')

    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-shot', 'talk')
    expect(figuresIn(studio)).toHaveLength(3)
  })

  it('lets the audience clap when a team scores', () => {
    const studio = showBackdrop('ROUND', [{ type: 'scoreChanged', team: 'RED', points: 3 }])

    expect(studio).toHaveAttribute('data-applause')
  })

  it.each([
    ['on the way', WALK_MILLIS / 2, 4],
    ['on the sofas', WALK_MILLIS * 2, 1],
  ])('shows everyone %s in a break', (_, sinceMillis, onFoot) => {
    const pause = {
      since: Date.now() - sinceMillis,
      endsAt: null,
      missingTeams: [] as string[],
    } as PauseView
    const { container } = render(
      <LookContext value="animated">
        <BreakPicture
          room={roomIn('ROUND')}
          pause={pause}
          view={BOTH_SOFAS}
          serverClockOffset={0}
        />
      </LookContext>,
    )

    expect(screen.queryByTestId('break-canvas')).not.toBeInTheDocument()
    expect(container.querySelectorAll('.soft-studio-figure')).toHaveLength(4)
    expect(container.querySelectorAll('[data-on-foot]')).toHaveLength(onFoot)
  })

  it('makes the guests smaller only where the sofa is full', () => {
    expect(guestSize([80])).toBe(1.35)
    expect(guestSize([70, 96])).toBe(1.35)
    expect(guestSize([48, 60])).toBeCloseTo(0.71)
  })
})
