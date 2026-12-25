import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { FaceDownCard } from '@/components/Playlist'
import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import { PixelIcon } from '@/components/settings/PixelIcon'
import { Wheel } from '@/components/wheel/Wheel'
import { LookContext } from '@/looks/lookContext'
import { softIconOf } from '@/looks/softIcon'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

const inTrickfilm = (picture: ReactElement) =>
  render(<LookContext value="animated">{picture}</LookContext>)

const sourceOf = (image: Element) =>
  decodeURIComponent((image.getAttribute('src') ?? image.getAttribute('href'))!)

const DRAWINGS = import.meta.glob<string>('../looks/softIcons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('the pictures of the games in Trickfilm', () => {
  it('have a soft drawing for every registered game', () => {
    const missing = Object.keys(ROUND_TYPE_BLOCKS).filter(
      (id) => !DRAWINGS[`../looks/softIcons/${id}.svg`],
    )

    expect(missing).toEqual([])
  })

  it('are plain drawings of 64 units without text or anything from outside', () => {
    for (const [file, source] of Object.entries(DRAWINGS)) {
      expect(source, file).toContain('viewBox="0 0 64 64"')
      expect(source, file).not.toMatch(/<(text|image|script|foreignObject)|href|url\(/)
    }
  })

  it('show the soft icon of a game in place of its pixels', () => {
    inTrickfilm(<GameIcon roundType="hotPotato" />)

    const icon = screen.getByTestId('game-icon')
    expect(sourceOf(icon)).toContain('viewBox="-3 -3 70 70"')
    expect(icon).not.toHaveClass('[image-rendering:pixelated]')
  })

  it('melt the pixels of a game that has no soft drawing', () => {
    const icon = softIconOf('brandNew', '<svg viewBox="0 0 16 16"><rect id="dot"/></svg>')

    expect(icon).toContain('feGaussianBlur')
    expect(icon).toContain('<rect id="dot"/>')
  })

  it.each([
    ['card', 'Heiße Kartoffel', ['Heiße', 'Kartoffel']],
    ['wide', 'Heiße Kartoffel', ['Heiße Kartoffel']],
  ] as const)('letter the name on a round %s cover with the soft icon', (form, name, lines) => {
    const { container } = inTrickfilm(<GameCover roundType="hotPotato" name={name} form={form} />)

    const cover = screen.getByRole('img', { name })
    expect(cover).not.toHaveAttribute('shape-rendering')
    expect(
      [...cover.querySelectorAll('[data-lettering] [data-line]')].map((line) =>
        line.getAttribute('data-line'),
      ),
    ).toEqual(lines)
    expect(sourceOf(container.querySelector('[data-motif]')!)).toContain('viewBox="-3 -3 70 70"')
  })

  it.each([
    ['menu icon', <PixelIcon name="games" />],
    ['wheel', <Wheel fields={[]} roundTypes={[]} rotation={0} />],
    ['face-down card', <FaceDownCard />],
  ])('draw the %s with smooth edges', (_, picture) => {
    const { container } = inTrickfilm(picture)

    expect(container.querySelector('svg')).not.toHaveAttribute('shape-rendering')
  })
})
