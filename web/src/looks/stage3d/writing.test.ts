import { writingIn } from '@/looks/stage3d/writing'

const CANVAS = new DOMRect(0, 0, 1000, 500)

function wallWith(html: string) {
  const wall = document.createElement('div')
  wall.innerHTML = html
  document.body.append(wall)
  const box = new DOMRect(100, 50, 200, 50)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(box)
  Range.prototype.getBoundingClientRect = () => new DOMRect(150, 50, 400, 50)
  return wall
}

beforeEach(() => {
  const context = {
    fillRect: () => {},
    getImageData: () => ({ data: [255, 210, 63, 255] }),
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never)
})

afterEach(() => {
  document.body.replaceChildren()
  delete (Range.prototype as Partial<Range>).getBoundingClientRect
  vi.restoreAllMocks()
})

it('finds the marked words with their place, size and colour', () => {
  const wall = wallWith(
    '<p data-stage-text style="font-size: 40px; line-height: 50px; color: gold"> Rot\n 12 </p><p>leise</p>',
  )
  expect(writingIn(wall, CANVAS)).toEqual([
    {
      kind: 'text',
      // Cut off where its element ends.
      place: [0.15, 0.1, 0.15, 0.1],
      text: 'Rot 12',
      colour: '#ffd23fff',
      size: 0.8,
      lines: 1,
    },
  ])
})

it('finds plates and figures, a plate before the words on it', () => {
  const wall = wallWith(
    '<div data-stage-panel style="border-top-left-radius: 10px"><b data-stage-text>Gewonnen</b><i data-stage-figure="Anna"></i></div>',
  )
  const parts = writingIn(wall, CANVAS)
  expect(parts.map(({ kind }) => kind)).toEqual(['panel', 'text', 'figure'])
  expect(parts[0]).toMatchObject({ round: 0.2, place: [0.1, 0.1, 0.2, 0.1] })
  expect(parts[2]).toMatchObject({ nickname: 'Anna' })
})
