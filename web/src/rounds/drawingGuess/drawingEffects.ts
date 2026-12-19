import {
  useLatestShowMoment,
  useShowMomentsSinceView,
  type ShowMoment,
} from '@/connection/showMoments'
import type { DrawingGuessEffectUnion, DrawingStroked } from '@/generated/messages'

function isDrawingEffect(type: DrawingGuessEffectUnion['type']) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'drawingGuess' &&
    (moment.effect as DrawingGuessEffectUnion).type === type
}

const isStroke = isDrawingEffect('stroke')

/** The pieces of strokes of this picture that arrived since the last view, in their order. */
export function useStrokePiecesSinceView(pictureNumber: number) {
  return useShowMomentsSinceView(isStroke)
    .map(({ moment }) => (moment.type === 'roundEffect' ? (moment.effect as DrawingStroked) : null))
    .filter((effect) => effect !== null && effect.picture === pictureNumber)
    .map((effect) => effect!.piece)
}

export function useLatestEffect<T extends DrawingGuessEffectUnion['type']>(type: T) {
  const latest = useLatestShowMoment(isDrawingEffect(type))
  return latest?.moment.type === 'roundEffect'
    ? {
        id: latest.id,
        effect: latest.moment.effect as Extract<DrawingGuessEffectUnion, { type: T }>,
      }
    : undefined
}
