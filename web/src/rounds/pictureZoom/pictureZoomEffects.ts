import { useLatestShowMoment, type ShowMoment } from '@/connection/showMoments'
import type { PictureZoomEffectUnion } from '@/generated/messages'

type PictureZoomEffectType = PictureZoomEffectUnion['type']

export function isPictureZoomEffect(...types: PictureZoomEffectType[]) {
  return (moment: ShowMoment) =>
    moment.type === 'roundEffect' &&
    moment.roundType === 'pictureZoom' &&
    types.includes((moment.effect as PictureZoomEffectUnion).type)
}

export function usePictureZoomMoment(...types: PictureZoomEffectType[]) {
  return useLatestShowMoment(isPictureZoomEffect(...types))
}
