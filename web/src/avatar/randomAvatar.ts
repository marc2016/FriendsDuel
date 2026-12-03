import type { Avatar, AvatarExtra } from '@/generated/messages'
import { BUILDS, EXTRAS, HAIR_COLOURS, HAIRS, SKINS, TOP_COLOURS, TOPS } from './parts'

type Dice = () => number

const EXTRA_CHOICES: AvatarExtra[][] = [
  [],
  ...(Object.keys(EXTRAS) as AvatarExtra[]).map((extra) => [extra]),
]

function pick<T>(choices: T[], dice: Dice): T {
  return choices[Math.floor(dice() * choices.length)]
}

function oneOf<Id extends string>(parts: Record<Id, unknown>, dice: Dice): Id {
  return pick(Object.keys(parts) as Id[], dice)
}

export function randomAvatar(dice: Dice = Math.random): Avatar {
  return {
    build: oneOf(BUILDS, dice),
    skin: oneOf(SKINS, dice),
    hair: oneOf(HAIRS, dice),
    hairColour: oneOf(HAIR_COLOURS, dice),
    top: oneOf(TOPS, dice),
    topColour: oneOf(TOP_COLOURS, dice),
    extras: pick(EXTRA_CHOICES, dice),
  }
}
