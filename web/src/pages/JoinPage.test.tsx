import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TOP_COLOURS } from '@/avatar/parts'
import type { Avatar } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { JoinPage } from './JoinPage'

const WITH_CROWN: Avatar = { ...ANY_AVATAR, hair: 'CROWN' }

async function joinAs(nickname: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Spitzname'), nickname)
  await user.click(screen.getByRole('radio', { name: 'Rot' }))
  await user.click(screen.getByRole('button', { name: 'Beitreten' }))
}

function chosenIn(group: string) {
  return within(screen.getByRole('group', { name: group }))
    .getAllByRole('radio')
    .filter((choice) => (choice as HTMLInputElement).checked)
    .map((choice) => choice.getAttribute('aria-label') ?? choice.parentElement?.textContent)
}

describe('JoinPage', () => {
  afterEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('stands on the studio stage', () => {
    render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('dresses the preview in the scarf of the chosen team and keeps its blue top', async () => {
    const user = userEvent.setup()
    render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)
    await user.click(screen.getByRole('radio', { name: 'Kobalt' }))

    await user.click(screen.getByRole('radio', { name: 'Rot' }))

    const preview = screen.getByRole('img', { name: 'Vorschau' })
    for (const scarf of within(preview).getAllByTestId('avatar-scarf')) {
      expect(scarf).toHaveAttribute('fill', 'var(--team-red)')
    }
    expect(within(preview).getByTestId('avatar-body')).toHaveAttribute('fill', TOP_COLOURS.BLUE.hex)
  })

  it('shows the figure this device joined with on an earlier evening again', async () => {
    const user = userEvent.setup()
    const firstEvening = render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)
    await user.click(screen.getByRole('radio', { name: 'Krone' }))
    await user.click(screen.getByRole('radio', { name: 'Latzhose' }))
    await joinAs('Ben')
    firstEvening.unmount()

    render(<JoinPage code="M3XQZ" onJoin={vi.fn()} onWatch={vi.fn()} />)

    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Krone'])
    expect(chosenIn('Oberteil')).toEqual(['Latzhose'])
  })

  it('prefills the saved nickname and figure of a signed-in player and joins with them', async () => {
    const user = userEvent.setup()
    const onJoin = vi.fn()
    render(
      <JoinPage
        code="K7PQM"
        account={{ username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }}
        onJoin={onJoin}
        onWatch={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc')
    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Krone'])
    await user.click(screen.getByRole('radio', { name: 'Rot' }))
    await user.click(screen.getByRole('button', { name: 'Beitreten' }))
    expect(onJoin).toHaveBeenCalledExactlyOnceWith('Marc', 'RED', WITH_CROWN)
  })

  it('prefers the saved figure of the account to the figure this device remembers', async () => {
    const firstEvening = render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)
    await userEvent.setup().click(screen.getByRole('radio', { name: 'Mütze' }))
    await joinAs('Ben')
    firstEvening.unmount()

    render(
      <JoinPage
        code="M3XQZ"
        account={{ username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }}
        onJoin={vi.fn()}
        onWatch={vi.fn()}
      />,
    )

    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Krone'])
  })

  it('prefills the saved nickname and figure once the account is resumed after the page is shown', () => {
    const page = render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)

    page.rerender(
      <JoinPage
        code="K7PQM"
        account={{ username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }}
        onJoin={vi.fn()}
        onWatch={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc')
    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Krone'])
  })

  it('keeps the nickname and figure already entered when the account is resumed afterwards', async () => {
    const user = userEvent.setup()
    const page = render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)
    await user.type(screen.getByLabelText('Spitzname'), 'Marc L')
    await user.click(screen.getByRole('radio', { name: 'Mütze' }))

    page.rerender(
      <JoinPage
        code="K7PQM"
        account={{ username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }}
        onJoin={vi.fn()}
        onWatch={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc L')
    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Mütze'])
  })

  it('shows a random figure on a device that never built one', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)

    render(<JoinPage code="K7PQM" onJoin={vi.fn()} onWatch={vi.fn()} />)

    expect(chosenIn('Stufe')).toEqual(['rund'])
    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Kopfhörer'])
    expect(chosenIn('Oberteil')).toEqual(['Pulli'])
  })

  it('joins with the built figure but offers a random one next time when the device keeps nothing', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Speicher gesperrt', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Speicher gesperrt', 'SecurityError')
    })
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const user = userEvent.setup()
    const onJoin = vi.fn()
    const firstEvening = render(<JoinPage code="K7PQM" onJoin={onJoin} onWatch={vi.fn()} />)
    await user.click(screen.getByRole('radio', { name: 'Krone' }))

    await joinAs('Ben')
    firstEvening.unmount()
    render(<JoinPage code="M3XQZ" onJoin={vi.fn()} onWatch={vi.fn()} />)

    expect(onJoin).toHaveBeenCalledExactlyOnceWith(
      'Ben',
      'RED',
      expect.objectContaining({ hair: 'CROWN' }),
    )
    expect(chosenIn('Frisur oder Kopfbedeckung')).toEqual(['Glatze'])
  })
})
