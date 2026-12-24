import { fireEvent, render, screen } from '@testing-library/react'
import type { PictureZoomSettings } from '@/generated/messages'
import { PictureZoomSettingsFields } from './PictureZoomSettingsFields'

const SETTINGS: PictureZoomSettings = { pictures: 5, pack: null, packName: null, secondsToFull: 25 }
const CHOICES = {
  packs: [
    { id: 'tiere', name: 'Tiere', hasPictures: true },
    { id: 'logos', name: 'Logos & Zeichen', hasPictures: false },
  ],
}

describe('the settings of the picture zoom', () => {
  it('offers all packs and those of the catalog, and tells where the pictures come from', () => {
    const onChange = vi.fn()
    render(
      <PictureZoomSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="zoom"
        choices={CHOICES}
      />,
    )

    const pack = screen.getByLabelText('Paket')
    expect([...pack.querySelectorAll('option')].map((option) => option.textContent)).toEqual([
      'Alle Pakete',
      'Tiere',
      'Logos & Zeichen (keine Bilder)',
    ])
    fireEvent.change(pack, { target: { value: 'tiere' } })
    expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, pack: 'tiere', packName: 'Tiere' })
    fireEvent.change(screen.getByLabelText('Zahl der Bilder'), { target: { value: '3' } })
    expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, pictures: 3 })
    expect(screen.getByText(/Wikimedia Commons/)).toBeVisible()
  })
})
