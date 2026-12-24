import { render, screen } from '@testing-library/react'
import type {
  Avatar,
  AvatarBuild,
  AvatarColour,
  AvatarExtra,
  AvatarHair,
  AvatarHairColour,
  AvatarSkin,
  AvatarTop,
} from '@/generated/messages'
import { AvatarFigure } from './AvatarFigure'
import { BUILDS, EXTRAS, HAIR_COLOURS, HAIRS, SKINS, TOP_COLOURS, TOPS } from './parts'

const MARC: Avatar = {
  build: 'MEDIUM',
  skin: 'TAN',
  hair: 'AFRO',
  hairColour: 'BROWN',
  top: 'HOODIE',
  topColour: 'BLUE',
  extras: [],
}

function drawingOf(element: Element): string {
  const attributes = [...element.attributes].map(({ name, value }) => `${name}="${value}"`).sort()
  const children = [...element.children].map(drawingOf).join('')
  return `<${element.tagName} ${attributes.join(' ')}>${children}</${element.tagName}>`
}

function rectanglesOf(testId: string) {
  return screen.getAllByTestId(testId).flatMap((part) => [...part.querySelectorAll('rect')])
}

function spanOf(testId: string) {
  const rectangles = rectanglesOf(testId)
  const left = Math.min(...rectangles.map((rect) => Number(rect.getAttribute('x'))))
  const right = Math.max(
    ...rectangles.map(
      (rect) => Number(rect.getAttribute('x')) + Number(rect.getAttribute('width')),
    ),
  )
  return right - left
}

function fillsOf(testId: string) {
  return new Set(rectanglesOf(testId).map((rect) => rect.getAttribute('fill')))
}

describe('AvatarFigure', () => {
  it('is named after the nickname of its player', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    expect(screen.getByRole('img', { name: 'Marc' })).toBeInTheDocument()
  })

  it('draws on a grid of 32 by 44 square pixels with crisp edges', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    const figure = screen.getByRole('img', { name: 'Marc' })
    expect(figure).toHaveAttribute('viewBox', '0 0 32 44')
    expect(figure).toHaveAttribute('shape-rendering', 'crispEdges')
    expect(figure).toHaveClass('pixel-figure')
  })

  it.each(['idle', 'happy', 'sad', 'shocked'] as const)(
    'draws every part from rectangles on whole pixels, nothing round, looking %s',
    (mood) => {
      for (const hair of Object.keys(HAIRS) as AvatarHair[]) {
        const { container, unmount } = render(
          <AvatarFigure
            avatar={{ ...MARC, build: 'ROUND', hair, extras: ['GLASSES', 'BEARD', 'FRECKLES'] }}
            name="Marc"
            mood={mood}
          />,
        )
        const svg = container.querySelector('svg')!
        expect(svg.querySelector('circle, ellipse, path, line, polygon, polyline')).toBeNull()
        for (const rect of svg.querySelectorAll('rect')) {
          expect(rect.hasAttribute('rx') || rect.hasAttribute('ry'), hair).toBe(false)
          for (const name of ['x', 'y', 'width', 'height']) {
            expect(Number.isInteger(Number(rect.getAttribute(name))), `${hair} ${name}`).toBe(true)
          }
        }
        unmount()
      }
    },
  )

  it.each(
    (Object.keys(BUILDS) as AvatarBuild[]).map((build, place, builds) => [
      build,
      builds[place - 1],
    ]),
  )('draws the build %s with a wider body and arms than the build before it', (build, before) => {
    let bodyBefore = 0
    let armsBefore = 0
    if (before) {
      const { unmount } = render(<AvatarFigure avatar={{ ...MARC, build: before }} name="Marc" />)
      bodyBefore = spanOf('avatar-body')
      armsBefore = spanOf('avatar-arm')
      unmount()
    }

    render(<AvatarFigure avatar={{ ...MARC, build }} name="Marc" />)

    expect(spanOf('avatar-body')).toBeGreaterThan(bodyBefore)
    expect(spanOf('avatar-arm')).toBeGreaterThan(armsBefore)
  })

  it('takes its outline, light and shadow from the look', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    expect(fillsOf('avatar-head')).toContain('var(--figure-outline)')
    expect(screen.getByRole('img', { name: 'Marc' }).style.filter).toBe('var(--figure-light)')
    expect(fillsOf('avatar-shadow')).toEqual(new Set(['var(--figure-shadow)']))
  })

  it.each([
    ['top', Object.keys(TOPS)],
    ['hair', Object.keys(HAIRS)],
  ] as const)(
    'draws the same after changing its %s as a figure that wore the new one from the start',
    (part, kinds) => {
      const wearing = (kind: string) => (
        <AvatarFigure avatar={{ ...MARC, [part]: kind }} name="Marc" />
      )
      const drawnFresh = new Map(
        kinds.map((kind) => {
          const fresh = render(wearing(kind))
          const drawing = drawingOf(fresh.container)
          fresh.unmount()
          return [kind, drawing]
        }),
      )
      for (const before of kinds) {
        for (const after of kinds) {
          const changed = render(wearing(before))
          changed.rerender(wearing(after))
          expect(drawingOf(changed.container), `${before} to ${after}`).toBe(drawnFresh.get(after))
          changed.unmount()
        }
      }
    },
    // Every pair of kinds takes a slow runner close to the usual 5 seconds.
    15_000,
  )

  it('stands on two feet', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    expect(screen.getAllByTestId('avatar-foot')).toHaveLength(2)
  })

  it.each([
    ['RED', 'var(--team-red)'],
    ['BLUE', 'var(--team-blue)'],
  ] as const)('wears a scarf in the colour of team %s and keeps its blue top', (team, colour) => {
    render(<AvatarFigure avatar={{ ...MARC, topColour: 'BLUE' }} team={team} name="Marc" />)

    expect(fillsOf('avatar-scarf')).toContain(colour)
    expect(fillsOf('avatar-body')).toContain(TOP_COLOURS.BLUE.hex)
  })

  it('wears a neutral gold scarf without a team', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    expect(fillsOf('avatar-scarf')).toContain('var(--gold)')
  })

  it('draws every hairstyle and headwear differently and nothing for bald', () => {
    const drawings = Object.keys(HAIRS).map((hair) => {
      const { unmount } = render(
        <AvatarFigure avatar={{ ...MARC, hair: hair as AvatarHair }} name="Marc" />,
      )
      const drawing = screen
        .queryAllByTestId('avatar-hair')
        .map((part) => part.outerHTML)
        .join('')
      unmount()
      return [hair, drawing]
    })

    expect(Object.fromEntries(drawings).BALD).toBe('')
    const drawn = drawings.filter(([hair]) => hair !== 'BALD').map(([, drawing]) => drawing)
    expect(drawn.every((drawing) => drawing !== '')).toBe(true)
    expect(new Set(drawn).size).toBe(drawn.length)
  })

  it('shows a different face for each mood and the normal one without a mood', () => {
    const faces = (['idle', 'happy', 'shocked', 'sad'] as const).map((mood) => {
      const { unmount } = render(<AvatarFigure avatar={MARC} mood={mood} name="Marc" />)
      const face = screen.getByTestId('avatar-face').innerHTML
      unmount()
      return face
    })
    render(<AvatarFigure avatar={MARC} name="Marc" />)

    expect(new Set(faces).size).toBe(4)
    expect(screen.getByTestId('avatar-face').innerHTML).toBe(faces[0])
  })

  it('raises its arms when happy', () => {
    const topOfArms = () =>
      screen
        .getAllByTestId('avatar-arm')
        .map((arm) =>
          Math.min(
            ...[...arm.querySelectorAll('rect')].map((rect) => Number(rect.getAttribute('y'))),
          ),
        )
    const { unmount } = render(<AvatarFigure avatar={MARC} name="Marc" />)
    const hanging = topOfArms()
    unmount()

    render(<AvatarFigure avatar={MARC} mood="happy" name="Marc" />)

    topOfArms().forEach((top, side) => expect(top).toBeLessThan(hanging[side]))
  })

  it('lets no part act as markup, not even one it does not know', () => {
    const markup = '<img src=x onerror=alert(1)>'
    const smuggled = {
      ...MARC,
      topColour: markup,
      hair: markup,
      build: markup,
    } as unknown as Avatar

    const { container } = render(<AvatarFigure avatar={smuggled} name={markup} />)

    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(container.innerHTML).not.toContain('<img')
    expect(screen.getByRole('img', { name: markup })).toBeInTheDocument()
    expect(screen.getByTestId('avatar-head')).toBeInTheDocument()
  })

  it('draws every top differently', () => {
    const drawings = Object.keys(TOPS).map((top) => {
      const { container, unmount } = render(
        <AvatarFigure avatar={{ ...MARC, top: top as AvatarTop }} name="Marc" />,
      )
      const drawing = container.innerHTML
      unmount()
      return drawing
    })

    expect(new Set(drawings).size).toBe(drawings.length)
  })

  // Clipped parts still count as lying behind the nickname below the figure in contrast audits.
  it.each(Object.keys(TOPS))('keeps the rectangles of the top %s within the drawing', (top) => {
    render(<AvatarFigure avatar={{ ...MARC, top: top as AvatarTop }} name="Marc" />)

    const [, viewTop, , viewHeight] = screen.getByRole('img').getAttribute('viewBox')!.split(' ')
    for (const rect of screen.getByTestId('avatar-top').querySelectorAll('rect')) {
      const bottom = Number(rect.getAttribute('y')) + Number(rect.getAttribute('height'))
      expect(bottom).toBeLessThanOrEqual(Number(viewTop) + Number(viewHeight))
    }
  })

  it.each(Object.entries(HAIR_COLOURS))('colours hair and beard %s', (hairColour, { hex }) => {
    render(
      <AvatarFigure
        avatar={{
          ...MARC,
          hair: 'SHORT',
          hairColour: hairColour as AvatarHairColour,
          extras: ['BEARD'],
        }}
        name="Marc"
      />,
    )

    expect(fillsOf('avatar-hair')).toContain(hex)
    expect(fillsOf('avatar-extra-BEARD')).toContain(hex)
  })

  it.each(Object.keys(EXTRAS))('draws the extra %s only when chosen', (extra) => {
    const { unmount } = render(<AvatarFigure avatar={MARC} name="Marc" />)
    expect(screen.queryByTestId(`avatar-extra-${extra}`)).not.toBeInTheDocument()
    unmount()

    render(<AvatarFigure avatar={{ ...MARC, extras: [extra as AvatarExtra] }} name="Marc" />)

    expect(screen.getByTestId(`avatar-extra-${extra}`)).toBeInTheDocument()
  })

  it.each(Object.entries(SKINS))('paints the head in the skin colour %s', (skin, { hex }) => {
    render(<AvatarFigure avatar={{ ...MARC, skin: skin as AvatarSkin }} name="Marc" />)

    expect(fillsOf('avatar-head')).toContain(hex)
  })

  it.each(Object.entries(TOP_COLOURS))('dresses the body in the colour %s', (colour, { hex }) => {
    render(<AvatarFigure avatar={{ ...MARC, topColour: colour as AvatarColour }} name="Marc" />)

    expect(fillsOf('avatar-body')).toContain(hex)
  })

  it('bobs while it stands idle on the stage, only while animations are on', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" motion="idle" />)

    expect(screen.getByTestId('avatar-motion')).toHaveClass('motion-safe:animate-avatar-bob')
  })

  it('jumps onto the stage instead of bobbing, only while animations are on', () => {
    render(<AvatarFigure avatar={MARC} name="Marc" motion="jump" />)

    const motion = screen.getByTestId('avatar-motion')
    expect(motion).toHaveClass('motion-safe:animate-avatar-jump')
    expect(motion).not.toHaveClass('motion-safe:animate-avatar-bob')
  })
})
