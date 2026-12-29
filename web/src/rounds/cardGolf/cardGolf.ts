import type { CardGolfEffectUnion, CardGolfSettings, CardGolfView } from '@/generated/messages'
import { roomAboveHeads } from '@/lib/roomAboveHeads'
import { CardGolfPhoneView } from '@/rounds/cardGolf/CardGolfPhoneView'
import { CardGolfSettingsFields } from '@/rounds/cardGolf/CardGolfSettingsFields'
import { CardGolfSpectatorView } from '@/rounds/cardGolf/CardGolfSpectatorView'
import { scoreName, summary } from '@/rounds/cardGolf/cardGolfText'
import { ExampleClip } from '@/rounds/cardGolf/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'

export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as CardGolfEffectUnion
  return shown.type === 'struck' && shown.intoBunker
    ? [{ mood: 'shocked', player: shown.player }]
    : []
}

export function sounds(effect: RoundEffect): Tone[] {
  const shown = effect as CardGolfEffectUnion
  switch (shown.type) {
    case 'struck':
      return [
        { type: 'square', frequency: 700, endFrequency: 300, delay: 0, duration: 0.05 },
        shown.intoBunker
          ? { type: 'sawtooth', frequency: 140, endFrequency: 70, delay: 0.6, duration: 0.15 }
          : { type: 'triangle', frequency: 220, delay: 0.65, duration: 0.05 },
      ]
    case 'holed':
      return [784, 988, 1319].map((frequency, index) => ({
        type: 'triangle',
        frequency,
        delay: 0.7 + index * 0.09,
        duration: 0.12,
      }))
    case 'scored':
      return [523, 659, 784].map((frequency, index) => ({
        type: 'square',
        frequency,
        delay: 1.1 + index * 0.12,
        duration: 0.2,
      }))
  }
}

function applauds(effect: RoundEffect) {
  const shown = effect as CardGolfEffectUnion
  return shown.type === 'scored' && shown.winners.length > 0
}

export const cardGolf: RoundTypeBlocks = {
  summary: (settings) => summary(settings as CardGolfSettings),
  SettingsFields: CardGolfSettingsFields,
  PhoneView: CardGolfPhoneView,
  SpectatorView: CardGolfSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    pageAroundField: true,
    ownAnswerField: () => true,
    figures: (content, players) => {
      const view = content as CardGolfView
      if (!roomAboveHeads(players)) return undefined
      return Object.fromEntries(
        view.players.flatMap((player) => {
          const says = scoreName(player, view.par)
          return says ? [[player.nickname, { says }]] : []
        }),
      )
    },
  },
  avatarCues,
  applauds,
  // A ball in a bunker happens to somebody all the time, so only the figure reacts.
  oohs: () => false,
  sounds,
}
