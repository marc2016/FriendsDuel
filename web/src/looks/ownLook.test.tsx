import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { OwnLookSetting } from '@/components/settings/OwnLookSetting'
import { LOOKS } from '@/looks/looks'
import { readOwnLookAnew } from '@/looks/ownLook'

beforeEach(() => {
  window.localStorage.clear()
  readOwnLookAnew()
})
afterEach(() => vi.restoreAllMocks())

const choice = () => screen.getByRole('combobox', { name: 'Look' })

test('offers every look and follows the room until the device chooses one', () => {
  render(<OwnLookSetting />)

  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
    'Wie im Raum',
    ...Object.values(LOOKS).map(({ name }) => name),
  ])
  expect(choice()).toHaveDisplayValue('Wie im Raum')
})

test('the choice outlasts a reload and can be given back to the room', async () => {
  const { unmount } = render(<OwnLookSetting />)
  await userEvent.selectOptions(choice(), 'Trickfilm')
  unmount()
  readOwnLookAnew()
  render(<OwnLookSetting />)
  expect(choice()).toHaveDisplayValue('Trickfilm')

  await userEvent.selectOptions(choice(), 'Wie im Raum')
  expect(choice()).toHaveDisplayValue('Wie im Raum')
  expect(window.localStorage).toHaveLength(0)
})

test('a remembered look that is no longer offered counts as none', () => {
  window.localStorage.setItem('friendsduel.look', 'comic-pop')
  readOwnLookAnew()
  render(<OwnLookSetting />)

  expect(choice()).toHaveDisplayValue('Wie im Raum')
})

test('without storage the look can still be chosen', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('no storage')
    })
  }
  readOwnLookAnew()
  render(<OwnLookSetting />)

  await userEvent.selectOptions(choice(), 'Trickfilm')
  expect(choice()).toHaveDisplayValue('Trickfilm')
})
