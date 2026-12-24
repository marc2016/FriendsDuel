import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShareLink } from './ShareLink'

describe('ShareLink', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('hands the link to the apps of the phone and minds no cancelling', async () => {
    const user = userEvent.setup()
    const share = vi.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'))
    vi.stubGlobal('navigator', { share, clipboard: {} })
    render(<ShareLink code="K7PQM" />)

    await user.click(screen.getByRole('button', { name: 'Link teilen' }))

    expect(share).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ url: `${window.location.origin}/r/K7PQM` }),
    )
  })

  it('copies the link where the device shares nothing', async () => {
    const user = userEvent.setup()
    render(<ShareLink code="K7PQM" />)

    await user.click(screen.getByRole('button', { name: 'Link kopieren' }))

    expect(await screen.findByText('✓ Kopiert')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/r/K7PQM`)
  })
})
