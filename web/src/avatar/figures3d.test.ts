import figures from '../../../stage3d/figures/figures.glb?url&inline'
import paletteFile from '../../../stage3d/figures/palette.json?raw'
import {
  BUILDS,
  EXTRAS,
  FIXED_COLOURS,
  HAIR_COLOURS,
  HAIRS,
  SKINS,
  TOP_COLOURS,
  TOPS,
} from './parts'

// The figures of the 3D-Show in stage3d/figures are built from the same kit as the flat ones. A
// new part or colour here needs its model or colour there.
const palette = JSON.parse(paletteFile) as Record<
  'skins' | 'hairColours' | 'topColours' | 'fixed',
  Record<string, string>
>

// A .glb file starts with a header of 12 bytes, then the length and the type of its JSON part.
function modelNames() {
  const file = Uint8Array.from(atob(figures.split(',')[1]), (letter) => letter.charCodeAt(0))
  const length = new DataView(file.buffer).getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(file.subarray(20, 20 + length))) as {
    nodes: { name: string; mesh?: number }[]
  }
  return new Set(json.nodes.filter(({ mesh }) => mesh !== undefined).map(({ name }) => name))
}

const hexOf = (colours: Record<string, { hex: string }>) =>
  Object.fromEntries(Object.entries(colours).map(([name, { hex }]) => [name, hex]))

describe('figures of the 3D-Show', () => {
  const models = modelNames()

  it('have a model for every build and top', () => {
    for (const build of Object.keys(BUILDS)) {
      expect(models).toContain(`hips_${build}`)
      for (const top of Object.keys(TOPS)) {
        expect(models).toContain(`top_${top}_${build}`)
        expect(models).toContain(`arms_${top}`)
      }
    }
  })

  it('have a model for every hairstyle, headgear and extra', () => {
    for (const hair of Object.keys(HAIRS).filter((hair) => hair !== 'BALD')) {
      expect(models).toContain(`hair_${hair}`)
    }
    for (const extra of Object.keys(EXTRAS)) {
      expect(models).toContain(`extra_${extra}`)
    }
  })

  it('have the colours of the avatar kit', () => {
    expect(palette.skins).toEqual(hexOf(SKINS))
    expect(palette.hairColours).toEqual(hexOf(HAIR_COLOURS))
    expect(palette.topColours).toEqual(hexOf(TOP_COLOURS))
  })

  it('have the fixed colours of the avatar kit', () => {
    const { fixed } = palette
    expect(fixed).toMatchObject({
      beanie: FIXED_COLOURS.beanie,
      beanie_brim: FIXED_COLOURS.beanieBrim,
      top_hat: FIXED_COLOURS.topHat,
      hat_band: FIXED_COLOURS.hatBand,
      gold: FIXED_COLOURS.crown,
      jewel: FIXED_COLOURS.jewel,
      headphones: FIXED_COLOURS.headphones,
      dungarees: FIXED_COLOURS.dungarees,
      trousers: FIXED_COLOURS.trousers,
      shoes: FIXED_COLOURS.shoes,
      lens: FIXED_COLOURS.glassLens,
      sunglasses: FIXED_COLOURS.sunglasses,
      freckles: FIXED_COLOURS.freckles,
      blush: FIXED_COLOURS.blush,
      metal: FIXED_COLOURS.robotMetal,
      joint: FIXED_COLOURS.robotJoint,
      visor: FIXED_COLOURS.robotVisor,
      robot_eyes: FIXED_COLOURS.robotEyes,
    })
  })
})
