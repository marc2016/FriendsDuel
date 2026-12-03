import { act, render, screen } from '@testing-library/react'
import { PreviousScoresContext, type PreviousScores } from '@/connection/previousScores'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { Team } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { useAvatarMood } from './moods'

function Mood({ nickname, team }: { nickname: string; team: Team }) {
  return <p data-testid={nickname}>{useAvatarMood(nickname, team)}</p>
}

function studio(showMoments: NumberedShowMoment[], previousScores: PreviousScores) {
  return (
    <PreviousScoresContext value={previousScores}>
      <ShowMomentsContext value={showMoments}>
        <Mood nickname="Anna" team="RED" />
        <Mood nickname="Cleo" team="RED" />
        <Mood nickname="Ben" team="BLUE" />
      </ShowMomentsContext>
    </PreviousScoresContext>
  )
}

function moodOf(nickname: string) {
  return screen.getByTestId(nickname).textContent
}

const BEFORE = { RED: 10, BLUE: 20 }

const RED_SCORED: NumberedShowMoment = {
  id: 1,
  moment: { type: 'scoreChanged', team: 'RED', points: 30 },
}

type StrikesEffect = { type: 'strike' | 'miss'; team: Team; player?: string }

function strikesEffect(effect: StrikesEffect, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'strikes', effect } }
}

describe('useAvatarMood', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    ROUND_TYPE_BLOCKS.strikes = {
      ...ROUND_TYPE_BLOCKS.testRound!,
      avatarCues: (effect) => {
        const { type, team, player } = effect as StrikesEffect
        if (type === 'miss' && player) {
          return [{ mood: 'sad', player }]
        }
        if (player) {
          return [
            { mood: 'sad', team },
            { mood: 'shocked', player },
          ]
        }
        return [{ mood: type === 'strike' ? 'shocked' : 'sad', team }]
      },
    }
  })

  afterEach(() => {
    vi.useRealTimers()
    delete ROUND_TYPE_BLOCKS.strikes
  })

  it('lets the team that scores rejoice and the other team look sad, then everyone looks normal', () => {
    const shown = render(studio([], BEFORE))
    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['idle', 'idle', 'idle'])

    shown.rerender(studio([RED_SCORED], BEFORE))

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['happy', 'happy', 'sad'])
    act(() => vi.advanceTimersByTime(2000))
    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['idle', 'idle', 'idle'])
  })

  it('lets the team whose points the room admin takes away look sad for a moment', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(
      studio(
        [
          { id: 1, moment: { type: 'scoreChanged', team: 'BLUE', points: 15 } },
          { id: 2, moment: { type: 'scoreCorrected', team: 'BLUE', amount: -5 } },
        ],
        BEFORE,
      ),
    )

    expect([moodOf('Ben'), moodOf('Anna')]).toEqual(['sad', 'idle'])
    act(() => vi.advanceTimersByTime(2000))
    expect(moodOf('Ben')).toBe('idle')
  })

  it('lets both teams rejoice when both score in the same step', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(
      studio(
        [
          { id: 1, moment: { type: 'scoreChanged', team: 'RED', points: 30 } },
          { id: 2, moment: { type: 'scoreChanged', team: 'BLUE', points: 25 } },
        ],
        BEFORE,
      ),
    )

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['happy', 'happy', 'happy'])
  })

  it('lets the team the round reports a strike for look shocked, then normal again', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(studio([strikesEffect({ type: 'strike', team: 'BLUE' })], BEFORE))

    expect([moodOf('Ben'), moodOf('Anna')]).toEqual(['shocked', 'idle'])
    act(() => vi.advanceTimersByTime(2000))
    expect(moodOf('Ben')).toBe('idle')
  })

  it('lets the team the round reports as missing out look sad for a moment', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(studio([strikesEffect({ type: 'miss', team: 'RED' })], BEFORE))

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['sad', 'sad', 'idle'])
  })

  it('gives a player the cue meant for them before the cue for their team', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(studio([strikesEffect({ type: 'strike', team: 'RED', player: 'Anna' })], BEFORE))

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['shocked', 'sad', 'idle'])
  })

  it('leaves the faces normal when a round type that reports no cues has something happen without points', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(
      studio(
        [
          {
            id: 1,
            moment: {
              type: 'roundEffect',
              roundType: 'testRound',
              effect: { type: 'buzzed', player: 'Ben' },
            },
          },
        ],
        BEFORE,
      ),
    )

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['idle', 'idle', 'idle'])
  })

  it('lets only the player the round reports as missing out look sad', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(studio([strikesEffect({ type: 'miss', team: 'RED', player: 'Cleo' })], BEFORE))

    expect([moodOf('Cleo'), moodOf('Anna'), moodOf('Ben')]).toEqual(['sad', 'idle', 'idle'])
  })

  it('shows the reaction to the newest moment', () => {
    const shown = render(studio([], BEFORE))

    shown.rerender(
      studio(
        [strikesEffect({ type: 'strike', team: 'BLUE' }, 1), { ...RED_SCORED, id: 2 }],
        BEFORE,
      ),
    )

    expect([moodOf('Anna'), moodOf('Ben')]).toEqual(['happy', 'sad'])
  })

  it('keeps a reaction playing through a later view of the room', () => {
    const shown = render(studio([], BEFORE))
    shown.rerender(studio([RED_SCORED], BEFORE))

    shown.rerender(studio([], { RED: 30, BLUE: 20 }))

    expect([moodOf('Anna'), moodOf('Ben')]).toEqual(['happy', 'sad'])
    act(() => vi.advanceTimersByTime(2000))
    expect([moodOf('Anna'), moodOf('Ben')]).toEqual(['idle', 'idle'])
  })

  it('shows no reaction to a score change whose previous points are unknown', () => {
    render(studio([RED_SCORED], {}))

    expect([moodOf('Anna'), moodOf('Ben')]).toEqual(['idle', 'idle'])
  })

  it('shows no face on a phone that reconnects or reloads after its team scored', () => {
    render(studio([], {}))

    expect([moodOf('Anna'), moodOf('Cleo'), moodOf('Ben')]).toEqual(['idle', 'idle', 'idle'])
  })
})
