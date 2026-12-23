import { fireEvent, render, screen, within } from '@testing-library/react'
import { NumberSetting, SelectSetting, SettingsGroups, SwitchSetting } from './fields'

describe('settings fields', () => {
  it('sorts settings into Inhalt, Zeiten and Regeln by what they are', () => {
    render(
      <SettingsGroups>
        <SwitchSetting id="steal" label="Klauen erlaubt" checked onChange={vi.fn()} />
        <NumberSetting
          id="buzz"
          label="Buzzern (Sekunden)"
          min={5}
          max={300}
          value={15}
          onChange={vi.fn()}
        />
        <NumberSetting
          id="questions"
          label="Zahl der Fragen"
          min={1}
          max={10}
          value={3}
          onChange={vi.fn()}
        />
        <NumberSetting
          id="points"
          label="Punkte je Frage"
          min={1}
          max={100}
          value={10}
          onChange={vi.fn()}
        />
        <SelectSetting id="pack" label="Paket" value="" onChange={vi.fn()}>
          <option value="">Alle Pakete</option>
        </SelectSetting>
      </SettingsGroups>,
    )

    const groups = screen.getAllByRole('region')
    expect(groups.map((group) => group.getAttribute('aria-label'))).toEqual([
      'Inhalt',
      'Zeiten',
      'Regeln',
    ])
    expect(within(groups[0]).getByLabelText('Zahl der Fragen')).toBeInTheDocument()
    expect(within(groups[0]).getByLabelText('Paket')).toBeInTheDocument()
    expect(within(groups[1]).getByLabelText('Buzzern (Sekunden)')).toBeInTheDocument()
    expect(within(groups[2]).getByLabelText('Klauen erlaubt')).toBeChecked()
    expect(within(groups[2]).getByLabelText('Punkte je Frage')).toBeInTheDocument()
  })

  it('steps a number with − and + and stops at its limits', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <NumberSetting id="n" label="Fragen" min={1} max={3} value={2} onChange={onChange} />,
    )
    const [less, more] = document.querySelectorAll('button')

    fireEvent.click(more)
    fireEvent.click(less)
    expect(onChange.mock.calls).toEqual([[3], [1]])

    rerender(<NumberSetting id="n" label="Fragen" min={1} max={3} value={3} onChange={onChange} />)
    expect(more).toBeDisabled()
    expect(screen.getByLabelText('Fragen')).toHaveValue(3)
  })

  it('switches a yes or no', () => {
    const onChange = vi.fn()
    render(<SwitchSetting id="s" label="Klauen erlaubt" checked={false} onChange={onChange} />)

    fireEvent.click(screen.getByLabelText('Klauen erlaubt'))

    expect(onChange).toHaveBeenCalledExactlyOnceWith(true)
  })
})
