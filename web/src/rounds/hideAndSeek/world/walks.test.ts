import type { HideAndSeekFigure } from '@/generated/messages'
import { describe, expect, it } from 'vitest'
import { figure } from '../fixtures'
import { OtherWalks } from '@/rounds/moving/otherWalks'
import { OwnWalk, type Move } from '@/rounds/moving/ownWalk'
import type { WorldMap } from '@/rounds/moving/worldMap'

const map: WorldMap = {
  width: 1000,
  height: 1000,
  start: { x: 500, y: 500 },
  edge: { left: 0, top: 0, right: 0, bottom: 0 },
  props: [],
  blocks: [],
}
const right = { x: 100, y: 0 }
const still = { x: 0, y: 0 }

function ownWalk() {
  const sent: Move[] = []
  return { sent, walk: new OwnWalk(map, { x: 500, y: 500, step: 0 }, (move) => sent.push(move)) }
}

describe('the own walk', () => {
  it('starts at once and moves between two steps', () => {
    const { walk, sent } = ownWalk()

    walk.advance(50, right, 1)
    walk.advance(25, right, 1)

    expect(sent).toEqual([{ step: 1, x: 100, y: 0 }])
    expect(walk.shown()).toEqual({ x: 503, y: 500 })
  })

  it('sends nothing while it stands still', () => {
    const { walk, sent } = ownWalk()

    walk.advance(200, still, 1)

    expect(sent).toEqual([])
  })

  it('stays where it is when the server confirms the steps late', () => {
    const { walk } = ownWalk()
    walk.advance(150, right, 1)

    walk.serverSays({ x: 506, y: 500 }, 1)
    walk.advance(50, still, 1)

    expect(walk.shown()).toEqual({ x: 518, y: 500 })
    expect(walk.corrected).toBe(0)
  })

  it('goes back when the server refused a step', () => {
    const { walk } = ownWalk()
    walk.advance(100, right, 1)

    walk.serverSays({ x: 506, y: 500 }, 2)
    walk.advance(50, still, 1)

    expect(walk.shown()).toEqual({ x: 506, y: 500 })
    expect(walk.corrected).toBe(6)
  })

  it('goes on counting where the server is after the page was loaded anew', () => {
    const sent: Move[] = []
    const walk = new OwnWalk(map, { x: 700, y: 500, step: 41 }, (move) => sent.push(move))

    walk.advance(50, right, 0.25)

    expect(sent).toEqual([{ step: 42, x: 100, y: 0 }])
    walk.advance(49.999, still, 1)
    expect(walk.shown().x).toBeCloseTo(701.5)
  })

  it('does not catch up on a long break', () => {
    const { walk, sent } = ownWalk()

    walk.advance(60_000, right, 1)

    expect(sent).toHaveLength(10)
  })
})

describe('the walks of the others', () => {
  const walks = () => new OtherWalks(({ nickname }: HideAndSeekFigure) => nickname)
  const at = (x: number) => [figure('Ben', { x, y: 10 })]

  function reported(arrivals: number[], x: (report: number) => number) {
    const others = walks()
    arrivals.forEach((arrival, report) => others.serverSays(report * 50, at(x(report)), arrival))
    return others
  }

  it('move evenly between the reported places', () => {
    const others = reported([0, 50, 100, 150, 200, 250, 300], (report) => report * 6)

    const places = [250, 260, 270, 280].map((now) => others.shown(now)[0].x)

    places.slice(1).forEach((x, i) => expect(x - places[i]).toBeCloseTo(1.2))
  })

  it('move evenly when a report arrives late', () => {
    const others = reported([0, 50, 100, 165, 200, 250, 300], (report) => report * 6)

    const places = [250, 260, 270, 280].map((now) => others.shown(now)[0].x)

    places.slice(1).forEach((x, i) => expect(x - places[i]).toBeCloseTo(1.2))
  })

  it('never stand still when a step reached the server late', () => {
    const others = reported([0, 50, 100, 150, 200, 250, 300], (r) => (r === 3 ? 2 : r) * 6)

    const places = [205, 225, 245, 265, 285].map((now) => others.shown(now)[0].x)

    places.slice(1).forEach((x, i) => expect(x - places[i]).toBeGreaterThan(1))
  })

  it('are shown later while reports arrive very unevenly', () => {
    const others = walks()
    for (let report = 0; report < 60; report += 1) {
      others.serverSays(report * 50, at(report * 6), report * 50 + (report % 3 === 0 ? 200 : 0))
    }

    const behind = 59 * 6 - others.shown(59 * 50)[0].x
    expect(behind).toBeGreaterThan((200 / 50) * 6)
    expect(behind).toBeLessThan((450 / 50) * 6)
  })

  it('go on smoothly after a pause of the evening', () => {
    const others = reported([0, 50, 100, 150, 200], (report) => report * 6)
    for (let report = 5; report < 13; report += 1) {
      others.serverSays(report * 50, at(report * 6), 60_000 + report * 50)
    }

    const places = [60_520, 60_530, 60_540].map((now) => others.shown(now)[0].x)
    places.slice(1).forEach((x, i) => expect(x - places[i]).toBeCloseTo(1.2))
  })

  it('stop at the last reported place', () => {
    const others = walks()
    others.serverSays(1000, at(0), 0)
    others.serverSays(1050, at(6), 50)

    expect(others.shown(5000)[0].x).toBe(6)
  })

  it('are nobody before the first report', () => {
    expect(walks().shown(0)).toEqual([])
  })
})
