import type {
  CountryOutlinesEffectUnion,
  CountryOutlinesSettings,
  CountryOutlinesView,
  Team,
} from '@/generated/messages'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import { CountryOutlinesPhoneView } from '@/rounds/countryOutlines/CountryOutlinesPhoneView'
import { CountryOutlinesSettingsFields } from '@/rounds/countryOutlines/CountryOutlinesSettingsFields'
import { CountryOutlinesSpectatorView } from '@/rounds/countryOutlines/CountryOutlinesSpectatorView'
import { ExampleClip } from '@/rounds/countryOutlines/ExampleClip'
import type { AvatarCue, FigureNotes, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'

const TEAMS: Team[] = ['RED', 'BLUE']

export function summary({ outlines, secondsPerHint, pack, packName }: CountryOutlinesSettings) {
  return [
    outlines === 1 ? '1 Umriss' : `${outlines} Umrisse`,
    pack === null ? 'alle Pakete' : (packName ?? pack),
    `${secondsPerHint} s je Hinweis`,
  ].join(' · ')
}

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const outlineEffect = effect as CountryOutlinesEffectUnion
  switch (outlineEffect.type) {
    case 'missed':
      return [{ mood: 'shocked', player: outlineEffect.player }]
    case 'revealed':
      return outlineEffect.solved ? [] : TEAMS.map((team) => ({ mood: 'sad', team }))
    default:
      return []
  }
}

export function sounds(effect: RoundEffect): Tone[] | undefined {
  const outlineEffect = effect as CountryOutlinesEffectUnion
  switch (outlineEffect.type) {
    case 'hintShown':
      return [{ type: 'sine', frequency: 520, endFrequency: 700, delay: 0, duration: 0.2 }]
    case 'missed':
      return [{ type: 'triangle', frequency: 220, endFrequency: 160, delay: 0, duration: 0.18 }]
    case 'solved':
      return [523, 659, 784, 1047].slice(0, outlineEffect.points).map((frequency, index) => ({
        type: 'square',
        frequency,
        delay: index * 0.1,
        duration: 0.16,
      }))
    case 'revealed':
      return outlineEffect.solved
        ? undefined
        : [{ type: 'triangle', frequency: 260, endFrequency: 130, delay: 0, duration: 0.5 }]
  }
}

/** The points above the head of who found it, and a cross while a guess for this hint is used up. */
export function figures(
  { phase, solvers, tried }: CountryOutlinesView,
  players: { nickname: string; team: Team }[],
): FigureNotes | undefined {
  if (phase === 'OVER' || !roomAboveHeads(players)) return undefined
  return Object.fromEntries([
    ...tried.map((player) => [player, { says: '✗' }]),
    ...solvers.map(({ player, points }) => [player, { says: `+${points}` }]),
  ])
}

function applauds(effect: RoundEffect) {
  const shown = effect as CountryOutlinesEffectUnion
  return shown.type === 'solved'
}

export const countryOutlines: RoundTypeBlocks = {
  summary: (settings) => summary(settings as CountryOutlinesSettings),
  SettingsFields: CountryOutlinesSettingsFields,
  PhoneView: CountryOutlinesPhoneView,
  SpectatorView: CountryOutlinesSpectatorView,
  ExampleClip,
  answerField: { placeholder: 'Dein Tipp', maxLength: 60 },
  taskPanel: {
    camera: 'close',
    onTelevision: (content) => {
      const { phase, solution } = content as CountryOutlinesView
      return phase === 'GUESSING' && !solution
    },
    figures: (content, players) => figures(content as CountryOutlinesView, players),
  },
  avatarCues,
  applauds,
  sounds,
}
