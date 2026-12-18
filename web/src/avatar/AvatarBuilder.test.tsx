import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { Avatar, Team } from '@/generated/messages'
import { AvatarBuilder } from './AvatarBuilder'
import { AvatarFigure } from './AvatarFigure'
import { SKINS, TOP_COLOURS } from './parts'
import { randomAvatar } from './randomAvatar'
import { coloursOf } from '@/test/figureColours'

const SLIM_AND_BALD: Avatar = {
  build: 'SLIM',
  skin: 'LIGHT',
  hair: 'BALD',
  hairColour: 'DARK_BROWN',
  top: 'TEE',
  topColour: 'WHITE',
  extras: [],
}

function BuilderWithItsFigure({ team }: { team?: Team }) {
  const [avatar, setAvatar] = useState(SLIM_AND_BALD)
  return <AvatarBuilder avatar={avatar} team={team} onChange={setAvatar} />
}

function preview() {
  return screen.getByRole('img', { name: 'Vorschau' })
}

function drawingOf(avatar: Avatar, testId: string) {
  const { unmount } = render(<AvatarFigure avatar={avatar} name="Vergleich" />)
  const drawing = within(screen.getByRole('img', { name: 'Vergleich' }))
    .getAllByTestId(testId)
    .map((part) => part.outerHTML.replace(/clip-path="[^"]*"/, ''))
    .join('')
  unmount()
  return drawing
}

function drawingInPreview(testId: string) {
  return within(preview())
    .getAllByTestId(testId)
    .map((part) => part.outerHTML.replace(/clip-path="[^"]*"/, ''))
    .join('')
}

describe('AvatarBuilder', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows the chosen hairstyle, hair colour and top in the preview at once', async () => {
    const user = userEvent.setup()
    render(<BuilderWithItsFigure />)

    await user.click(
      within(screen.getByRole('group', { name: 'Frisur oder Kopfbedeckung' })).getByRole('radio', {
        name: 'Afro',
      }),
    )
    await user.click(
      within(screen.getByRole('group', { name: 'Haarfarbe' })).getByRole('radio', {
        name: 'Pink',
      }),
    )
    await user.click(
      within(screen.getByRole('group', { name: 'Oberteil' })).getByRole('radio', {
        name: 'Latzhose',
      }),
    )

    const built = { ...SLIM_AND_BALD, hair: 'AFRO', hairColour: 'PINK', top: 'DUNGAREES' } as const
    expect(drawingInPreview('avatar-hair')).toBe(drawingOf(built, 'avatar-hair'))
    expect(drawingInPreview('avatar-top')).toBe(drawingOf(built, 'avatar-top'))
  })

  it('shows a wider body with its top and arms when the build round replaces slim', async () => {
    const user = userEvent.setup()
    render(<BuilderWithItsFigure />)
    const group = screen.getByRole('group', { name: 'Stufe' })
    expect(within(group).getByRole('radio', { name: 'schmal' })).toBeChecked()

    await user.click(within(group).getByRole('radio', { name: 'rund' }))

    const round = { ...SLIM_AND_BALD, build: 'ROUND' } as const
    expect(drawingInPreview('avatar-body')).toBe(drawingOf(round, 'avatar-body'))
    expect(drawingInPreview('avatar-arm')).toBe(drawingOf(round, 'avatar-arm'))
    expect(drawingInPreview('avatar-body')).not.toBe(drawingOf(SLIM_AND_BALD, 'avatar-body'))
  })

  it('offers natural and fantasy skin colours apart and paints the chosen one', async () => {
    const user = userEvent.setup()
    render(<BuilderWithItsFigure />)
    const skin = screen.getByRole('group', { name: 'Hautfarbe' })
    const natural = within(skin).getByRole('group', { name: 'Natürlich' })
    const fantasy = within(skin).getByRole('group', { name: 'Fantasie' })
    expect(within(natural).getAllByRole('radio')).toHaveLength(6)
    expect(within(fantasy).getAllByRole('radio')).toHaveLength(4)

    await user.click(within(fantasy).getByRole('radio', { name: 'Minzgrün' }))

    expect(coloursOf(within(preview()).getByTestId('avatar-head'))).toContain(SKINS.MINT.hex)
    expect(within(natural).getByRole('radio', { name: 'Hell' })).not.toBeChecked()
  })

  it('wears the scarf of the chosen team red over a blue top', async () => {
    const user = userEvent.setup()
    render(<BuilderWithItsFigure team="RED" />)

    await user.click(
      within(screen.getByRole('group', { name: 'Farbe des Oberteils' })).getByRole('radio', {
        name: 'Kobalt',
      }),
    )

    for (const scarf of within(preview()).getAllByTestId('avatar-scarf')) {
      expect(coloursOf(scarf)).toContain('var(--team-red)')
    }
    expect(coloursOf(within(preview()).getByTestId('avatar-body'))).toContain(TOP_COLOURS.BLUE.hex)
  })

  it('takes off the glasses when the sunglasses are added to glasses and beard', async () => {
    const user = userEvent.setup()
    render(<BuilderWithItsFigure />)
    const extras = screen.getByRole('group', { name: 'Extras' })
    await user.click(within(extras).getByRole('checkbox', { name: 'Brille' }))
    await user.click(within(extras).getByRole('checkbox', { name: 'Bart' }))

    await user.click(within(extras).getByRole('checkbox', { name: 'Sonnenbrille' }))

    expect(within(preview()).getByTestId('avatar-extra-SUNGLASSES')).toBeInTheDocument()
    expect(within(preview()).getByTestId('avatar-extra-BEARD')).toBeInTheDocument()
    expect(within(preview()).queryByTestId('avatar-extra-GLASSES')).not.toBeInTheDocument()
    expect(within(extras).getByRole('checkbox', { name: 'Brille' })).not.toBeChecked()
  })

  it('rolls a whole figure from the kit with Zufall, whose parts can then be changed', async () => {
    const user = userEvent.setup()
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    render(<BuilderWithItsFigure />)

    await user.click(screen.getByRole('button', { name: 'Zufall' }))

    const rolled = randomAvatar(() => 0.99)
    expect(drawingInPreview('avatar-body')).toBe(drawingOf(rolled, 'avatar-body'))
    expect(drawingInPreview('avatar-hair')).toBe(drawingOf(rolled, 'avatar-hair'))
    for (const group of ['Stufe', 'Hautfarbe', 'Frisur oder Kopfbedeckung', 'Oberteil']) {
      const choices = within(screen.getByRole('group', { name: group })).getAllByRole('radio')
      expect(choices.filter((choice) => (choice as HTMLInputElement).checked)).toHaveLength(1)
    }

    await user.click(screen.getByRole('radio', { name: 'Krone' }))

    expect(drawingInPreview('avatar-hair')).toBe(
      drawingOf({ ...rolled, hair: 'CROWN' }, 'avatar-hair'),
    )
  })
})
