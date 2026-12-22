import type { HotPotatoEffectUnion, HotPotatoSettings } from '@/generated/messages'
import { ExampleClip } from '@/rounds/hotPotato/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import { HotPotatoPhoneView } from '@/rounds/hotPotato/HotPotatoPhoneView'
import { HotPotatoSettingsFields } from '@/rounds/hotPotato/HotPotatoSettingsFields'
import { HotPotatoSpectatorView } from '@/rounds/hotPotato/HotPotatoSpectatorView'
import { summary } from '@/rounds/hotPotato/hotPotatoText'

/** The holder's figure looks shocked when the potato pops. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const popped = effect as HotPotatoEffectUnion
  return popped.type === 'popped' ? [{ mood: 'shocked', player: popped.holder }] : []
}

export const hotPotato: RoundTypeBlocks = {
  summary: (settings) => summary(settings as HotPotatoSettings),
  SettingsFields: HotPotatoSettingsFields,
  PhoneView: HotPotatoPhoneView,
  SpectatorView: HotPotatoSpectatorView,
  ExampleClip,
  taskPanel: { camera: 'close' },
  avatarCues,
}
