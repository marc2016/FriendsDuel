import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import {
  mustBeDrawn,
  ShowMomentsContext,
  useShowMomentsSinceView,
  type NumberedShowMoment,
  type ShowMoment,
} from '@/connection/showMoments'

function piece(id: number, text: string): NumberedShowMoment {
  return {
    id,
    moment: { type: 'roundEffect', roundType: 'sketchRound', effect: { piece: text } },
  } as NumberedShowMoment
}

const isSketch = (moment: ShowMoment) =>
  moment.type === 'roundEffect' && moment.roundType === 'sketchRound'

describe('useShowMomentsSinceView', () => {
  it('gives every matching show moment since the view in the order it arrived', () => {
    const moments: NumberedShowMoment[] = [
      piece(1, 'a'),
      { id: 2, moment: { type: 'scoreChanged', team: 'RED', points: 3 } } as NumberedShowMoment,
      piece(3, 'b'),
    ]
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShowMomentsContext value={moments}>{children}</ShowMomentsContext>
    )

    const { result } = renderHook(() => useShowMomentsSinceView(isSketch), { wrapper })

    expect(result.current.map(({ id }) => id)).toEqual([1, 3])
  })
})

describe('mustBeDrawn', () => {
  const effect = (roundType: string, type: string) =>
    ({ type: 'roundEffect', roundType, effect: { type } }) as ShowMoment

  it('leaves out the effects that come many times a second and stand in the next view', () => {
    expect(mustBeDrawn(effect('drawingGuess', 'stroke'))).toBe(false)
    expect(mustBeDrawn(effect('sameWavelength', 'pointerMoved'))).toBe(false)
  })

  it('takes in every other effect and the moments of the show', () => {
    expect(mustBeDrawn(effect('surveyBoard', 'struck'))).toBe(true)
    expect(mustBeDrawn({ type: 'roundStarted', number: 1, count: 1 })).toBe(true)
  })
})
