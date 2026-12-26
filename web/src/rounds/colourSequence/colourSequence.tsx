import type {
  ColourSequenceEffectUnion,
  ColourSequenceSettings,
  ColourSequenceView,
  Pad,
  Team,
} from '@/generated/messages'
import { ExampleClip } from '@/rounds/colourSequence/ExampleClip'
import type { AvatarCue, RoundEffect, RoundTypeBlocks } from '@/rounds/roundTypes'
import type { Tone } from '@/sound/SoundBoard'
import { ColourSequencePhoneView } from '@/rounds/colourSequence/ColourSequencePhoneView'
import { ColourSequenceSettingsFields } from '@/rounds/colourSequence/ColourSequenceSettingsFields'
import { ColourSequenceSpectatorView } from '@/rounds/colourSequence/ColourSequenceSpectatorView'
import { summary } from '@/rounds/colourSequence/colourSequenceText'

const TEAMS: Team[] = ['RED', 'BLUE']

/** Every field its own tone, the four notes of a major chord. */
const PAD_TONES: Record<Pad, number> = { RED: 523, BLUE: 659, GREEN: 784, YELLOW: 1047 }

export function sounds(effect: RoundEffect): Tone[] | undefined {
  const shown = effect as ColourSequenceEffectUnion
  return shown.type === 'padLit'
    ? [{ type: 'square', frequency: PAD_TONES[shown.pad], delay: 0, duration: 0.4 }]
    : undefined
}

/** A player who goes out looks shocked; at the end the figures of a team without the win are sad. */
export function avatarCues(effect: RoundEffect): AvatarCue[] {
  const shown = effect as ColourSequenceEffectUnion
  if (shown.type === 'playerOut') {
    return [{ mood: 'shocked', player: shown.player }]
  }
  if (shown.type === 'result') {
    return TEAMS.filter((team) => !shown.winners.includes(team)).map((team) => ({
      mood: 'sad',
      team,
    }))
  }
  return []
}

function applauds(effect: RoundEffect) {
  const shown = effect as ColourSequenceEffectUnion
  return shown.type === 'result' && shown.winners.length > 0
}

export const colourSequence: RoundTypeBlocks = {
  summary: (settings) => summary(settings as ColourSequenceSettings),
  SettingsFields: ColourSequenceSettingsFields,
  PhoneView: ColourSequencePhoneView,
  SpectatorView: ColourSequenceSpectatorView,
  ExampleClip,
  taskPanel: {
    camera: 'close',
    figures: (content) => {
      const { players, phase } = content as ColourSequenceView
      return Object.fromEntries(
        players.map(({ nickname, outAt, done, taps }) => [
          nickname,
          outAt !== null
            ? { says: `Raus bei ${outAt}`, out: true }
            : { says: phase === 'repeating' ? (done ? `${taps} ✓` : String(taps)) : undefined },
        ]),
      )
    },
  },
  avatarCues,
  applauds,
  sounds,
}
