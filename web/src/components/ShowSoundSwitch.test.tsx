import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FooterInvitation } from '@/components/FooterBar'
import { PhoneMenu } from '@/components/PhoneMenu'
import { OwnShowSoundContext } from '@/sound/useOwnShowSound'

const TURN_ON = { name: 'Show-Klänge einschalten' }

describe('the switch for the show sounds', () => {
  it('stands in the bar of a large screen', async () => {
    const toggle = vi.fn()
    render(
      <OwnShowSoundContext value={{ on: false, toggle }}>
        <FooterInvitation code="XBPZ8" />
      </OwnShowSoundContext>,
    )

    await userEvent.click(screen.getByRole('button', TURN_ON))

    expect(toggle).toHaveBeenCalledOnce()
  })

  it('stands in the menu of a phone, which closes once it is pressed', async () => {
    const toggle = vi.fn()
    render(
      <OwnShowSoundContext value={{ on: false, toggle }}>
        <PhoneMenu kind="player">{null}</PhoneMenu>
      </OwnShowSoundContext>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Menü' }))

    await userEvent.click(screen.getByRole('button', TURN_ON))

    expect(toggle).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('switches off what is on', () => {
    render(
      <OwnShowSoundContext value={{ on: true, toggle: vi.fn() }}>
        <FooterInvitation code="XBPZ8" />
      </OwnShowSoundContext>,
    )

    expect(screen.getByRole('button', { name: 'Show-Klänge ausschalten' })).toBeInTheDocument()
  })

  it('is missing where there is nothing to switch', () => {
    render(<FooterInvitation code="XBPZ8" />)

    expect(screen.queryByRole('button', TURN_ON)).not.toBeInTheDocument()
  })
})
