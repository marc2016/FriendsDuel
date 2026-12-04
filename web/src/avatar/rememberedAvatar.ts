import type { Avatar } from '@/generated/messages'
import { BUILDS, EXTRAS, HAIR_COLOURS, HAIRS, SKINS, TOP_COLOURS, TOPS } from './parts'

const STORAGE_NAME = 'friendsduel.avatar'

// Browsers that allow the page no storage throw; the figure is then simply not remembered.
export function rememberAvatar(avatar: Avatar) {
  try {
    window.localStorage.setItem(STORAGE_NAME, JSON.stringify(avatar))
  } catch {
    return
  }
}

export function rememberedAvatar(): Avatar | undefined {
  try {
    const remembered: unknown = JSON.parse(window.localStorage.getItem(STORAGE_NAME) ?? 'null')
    return isOfTheKit(remembered) ? remembered : undefined
  } catch {
    return undefined
  }
}

function isOfTheKit(remembered: unknown): remembered is Avatar {
  if (typeof remembered !== 'object' || remembered === null) {
    return false
  }
  const avatar = remembered as Record<keyof Avatar, unknown>
  const extras = avatar.extras
  return (
    isOneOf(BUILDS, avatar.build) &&
    isOneOf(SKINS, avatar.skin) &&
    isOneOf(HAIRS, avatar.hair) &&
    isOneOf(HAIR_COLOURS, avatar.hairColour) &&
    isOneOf(TOPS, avatar.top) &&
    isOneOf(TOP_COLOURS, avatar.topColour) &&
    Array.isArray(extras) &&
    extras.every((extra) => isOneOf(EXTRAS, extra)) &&
    new Set(extras).size === extras.length &&
    !(extras.includes('GLASSES') && extras.includes('SUNGLASSES'))
  )
}

function isOneOf(parts: object, id: unknown) {
  return typeof id === 'string' && Object.hasOwn(parts, id)
}
