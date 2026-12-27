import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { BOARD_RATIO } from './board'
import { house, islandDuelView, road } from './fixtures'
import { IslandBoard, type Shown } from './IslandBoard'

const SIZE = { width: `min(90cqw, calc((100cqh - 10cqmin) * ${BOARD_RATIO}))` }

function Scene({ text, island }: { text: string; island: Shown }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <div style={SIZE}>
        <IslandBoard island={island} />
      </div>
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const START = islandDuelView()
const ROADS = [...START.roads, road(62, 73, 'RED')]
const HARVEST = { ...START, phase: 'harvest' }
const VILLAGE = { ...START, roads: ROADS, houses: [...START.houses, house(73, 'RED')] }
const CASTLE = {
  ...VILLAGE,
  houses: VILLAGE.houses.map((each) => (each.corner === 46 ? house(46, 'BLUE', true) : each)),
}

const FRAMES = [
  <Scene key="harvest" text="Gewürfelte Felder liefern." island={HARVEST} />,
  <Scene key="village" text="Wege und Dörfer bauen." island={VILLAGE} />,
  <Scene key="castle" text="Burgen zählen doppelt." island={CASTLE} />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
