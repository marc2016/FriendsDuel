import type {
  AvatarBuild,
  AvatarColour,
  AvatarExtra,
  AvatarHair,
  AvatarHairColour,
  AvatarSkin,
  AvatarTop,
} from '@/generated/messages'

type Part = { name: string }
type Colour = Part & { hex: string }

export const BUILDS = {
  SLIM: { name: 'schmal' },
  MEDIUM: { name: 'mittel' },
  STURDY: { name: 'kräftig' },
  ROUND: { name: 'rund' },
  // The robot build belongs to bots only, so no player can choose it.
} satisfies Record<Exclude<AvatarBuild, 'ROBOT'>, Part>

export const HAIRS = {
  BALD: { name: 'Glatze' },
  SHORT: { name: 'Kurz' },
  CURLY: { name: 'Locken' },
  LONG: { name: 'Lang' },
  BUN: { name: 'Dutt' },
  AFRO: { name: 'Afro' },
  MOHAWK: { name: 'Iro' },
  CAP: { name: 'Kappe' },
  BEANIE: { name: 'Mütze' },
  TOP_HAT: { name: 'Zylinder' },
  CROWN: { name: 'Krone' },
  HEADPHONES: { name: 'Kopfhörer' },
} satisfies Record<AvatarHair, Part>

export const HAIR_COLOURS = {
  DARK_BROWN: { name: 'Dunkelbraun', hex: '#2b1a10' },
  BROWN: { name: 'Braun', hex: '#6b3b1f' },
  STRAWBERRY_BLOND: { name: 'Kupferblond', hex: '#c98a3e' },
  BLOND: { name: 'Blond', hex: '#f1d27a' },
  GREY: { name: 'Grau', hex: '#d9d9d9' },
  PINK: { name: 'Pink', hex: '#e24a8b' },
  BLUE: { name: 'Eisig', hex: '#4fb6ff' },
  GREEN: { name: 'Grün', hex: '#46c46a' },
} satisfies Record<AvatarHairColour, Colour>

export const TOPS = {
  TEE: { name: 'T-Shirt' },
  HOODIE: { name: 'Hoodie' },
  STRIPES: { name: 'Ringel' },
  DUNGAREES: { name: 'Latzhose' },
  JACKET: { name: 'Jacke' },
  SWEATER: { name: 'Pulli' },
} satisfies Record<AvatarTop, Part>

export const EXTRAS = {
  GLASSES: { name: 'Brille' },
  SUNGLASSES: { name: 'Sonnenbrille' },
  BEARD: { name: 'Bart' },
  FRECKLES: { name: 'Sommersprossen' },
} satisfies Record<AvatarExtra, Part>

export const SKINS = {
  PORCELAIN: { name: 'Porzellan', hex: '#f6d3b8', group: 'Natürlich' },
  LIGHT: { name: 'Hell', hex: '#ecc0a0', group: 'Natürlich' },
  BEIGE: { name: 'Beige', hex: '#e0ac85', group: 'Natürlich' },
  TAN: { name: 'Gebräunt', hex: '#c98b5e', group: 'Natürlich' },
  BROWN: { name: 'Braun', hex: '#8d5a3b', group: 'Natürlich' },
  DEEP: { name: 'Dunkelbraun', hex: '#5a3825', group: 'Natürlich' },
  SKY: { name: 'Himmel', hex: '#8fd0ff', group: 'Fantasie' },
  MINT: { name: 'Minzgrün', hex: '#9be08b', group: 'Fantasie' },
  LILAC: { name: 'Flieder', hex: '#c9a2ff', group: 'Fantasie' },
  GOLD: { name: 'Gold', hex: '#ffd75e', group: 'Fantasie' },
} satisfies Record<AvatarSkin, Colour & { group: 'Natürlich' | 'Fantasie' }>

export const TOP_COLOURS = {
  WHITE: { name: 'Weiß', hex: '#ffffff' },
  NAVY: { name: 'Marine', hex: '#2b3a7a' },
  GOLD: { name: 'Gold', hex: '#ffcc33' },
  TEAL: { name: 'Türkis', hex: '#2ec4a0' },
  ORANGE: { name: 'Orange', hex: '#ff8a3d' },
  PURPLE: { name: 'Lila', hex: '#a46bff' },
  ROSE: { name: 'Himbeere', hex: '#e9435e' },
  BLUE: { name: 'Kobalt', hex: '#3d8bff' },
  GREEN: { name: 'Grün', hex: '#46c46a' },
  PINK: { name: 'Rosa', hex: '#ff9fd0' },
  SKY: { name: 'Azur', hex: '#8fd0ff' },
  GREY: { name: 'Grau', hex: '#a3a9c2' },
} satisfies Record<AvatarColour, Colour>

export const FIXED_COLOURS = {
  beanie: '#ff8a3d',
  beanieBrim: '#ffb27a',
  pompom: '#ffffff',
  topHat: '#1b1b24',
  hatBand: '#e9435e',
  crown: '#ffcc33',
  jewel: '#e9435e',
  headphones: '#a46bff',
  dungarees: '#3d6fd6',
  collar: '#ffffff',
  trousers: '#2b2d55',
  shoes: '#f2f0ff',
  glassLens: '#d6efff',
  sunglasses: '#111111',
  freckles: '#a0522d',
  blush: '#ff7a86',
  robotMetal: '#c4bfe6',
  robotJoint: '#8a84b8',
  robotVisor: '#17162c',
  robotEyes: '#4dff9a',
}
