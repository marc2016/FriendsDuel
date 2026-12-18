import type { PictureZoomView, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const UNAVAILABLE_NOTICE = 'Gerade können keine Bilder geladen werden.'
export const OVER_NOTICE = 'Alle Bilder gespielt'
export const SOURCE_NOTE = 'Bilder: Wikimedia Commons'

export const roundScores = ({ scores }: PictureZoomView) =>
  (Object.keys(TEAM_NAMES) as Team[])
    .map((team) => `${TEAM_NAMES[team]} ${scores[team] ?? 0}`)
    .join(' · ')

export const pictureName = ({ pictureNumber, pictureCount }: PictureZoomView) =>
  `Bild ${pictureNumber} von ${pictureCount}`

export const showsPicture = ({ phase }: PictureZoomView) =>
  phase !== 'unavailable' && phase !== 'over'
