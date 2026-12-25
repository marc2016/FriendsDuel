import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { LookContext } from '@/looks/lookContext'
import type { LookId } from '@/looks/looks'
import { PadSymbol } from './colourSequence/PadSymbol'
import { BombGlyphSign } from './confettiBomb/BombGlyphSign'
import { CountryMap } from './countryOutlines/CountryMap'
import { outlineView } from './countryOutlines/fixtures'
import { MAP_COLUMNS, SOFT_FINENESS as SOFT_MAP } from './countryOutlines/mapArt'
import { BombWire } from './confettiBomb/BombWire'
import { Potato, Puff } from './hotPotato/Potato'
import { snakesView } from './pixelSnakes/fixtures'
import { SnakeField } from './pixelSnakes/SnakeField'
import { Dial } from './sameWavelength/Dial'
import { DIAL_WIDTH, SOFT_FINENESS } from './sameWavelength/dialArt'
import { BarrierIcon, CannonIcon, MonsterIcon } from './towerDefense/MonsterIcon'

const PICTURES: [string, ReactNode][] = [
  ['the sign of a pad', <PadSymbol pad="RED" />],
  ['a sign of the bomb', <BombGlyphSign glyph="CAT" />],
  ['a wire', <BombWire colour="BLUE" place={0} />],
  ['a cut wire', <BombWire colour="GREEN" place={1} cut />],
  ['the monster', <MonsterIcon colour="pink" />],
  ['the cannon', <CannonIcon team="RED" />],
  ['the barrier', <BarrierIcon />],
]

function shown(look: LookId, picture: ReactNode) {
  return render(<LookContext value={look}>{picture}</LookContext>).container
}

describe('the pictures of the playing fields', () => {
  it.each(PICTURES)('draws %s from round shapes in Trickfilm', (_, picture) => {
    const container = shown('animated', picture)

    expect(container.querySelector('path')).not.toBeNull()
    expect(container.querySelector('rect')).toBeNull()
    expect(container.querySelector('[shape-rendering]')).toBeNull()
  })

  it.each(PICTURES)('draws %s from square pixels in Pixel', (_, picture) => {
    const container = shown('pixel', picture)

    expect(container.querySelector('rect')).not.toBeNull()
    expect(container.querySelector('path')).toBeNull()
  })

  it.each([
    ['potato', <Potato />],
    ['puff', <Puff />],
  ])('has a %s of its own in Trickfilm', (_, picture) => {
    const source = (look: LookId) => shown(look, picture).querySelector('img')!.src

    expect(source('animated')).not.toBe(source('pixel'))
  })

  it('draws the dial finer in Trickfilm, so that its arcs are smooth', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const dial = <Dial left="kalt" right="heiß" needle={50} dots={[]} target={null} />

    expect(shown('animated', dial).querySelector('canvas')!.width).toBe(DIAL_WIDTH * SOFT_FINENESS)
    expect(shown('pixel', dial).querySelector('canvas')!.width).toBe(DIAL_WIDTH)
  })

  it('draws the map of an outline finer in Trickfilm, so that its coasts are smooth', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const map = <CountryMap view={outlineView(1)} />

    expect(shown('animated', map).querySelector('canvas')!.width).toBe(MAP_COLUMNS * SOFT_MAP)
    expect(shown('pixel', map).querySelector('canvas')!.width).toBe(MAP_COLUMNS)
  })

  it('draws snakes, coins and floor round in Trickfilm', () => {
    const field = <SnakeField view={snakesView()} own="Anna" />
    const container = shown('animated', field)

    expect(container.querySelector('[shape-rendering]')).toBeNull()
    expect(container.querySelector('rect:not([rx])')).toBeNull()
    expect(container.querySelectorAll('[data-testid="coin"] circle')).not.toHaveLength(0)
    expect(container.querySelector('path')).toHaveAttribute('stroke-linecap', 'round')
  })

  it('keeps snakes, coins and floor square in Pixel', () => {
    const container = shown('pixel', <SnakeField view={snakesView()} own="Anna" />)

    expect(container.querySelector('svg')).toHaveAttribute('shape-rendering', 'crispEdges')
    expect(container.querySelector('circle, rect[rx]')).toBeNull()
    expect(container.querySelector('path')).toHaveAttribute('stroke-linecap', 'square')
  })
})
