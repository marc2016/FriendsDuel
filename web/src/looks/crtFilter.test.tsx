import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CrtFilterSetting } from '@/components/settings/CrtFilterSetting'
import { readCrtFilterAnew } from '@/looks/crtFilter'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'

function reload() {
  readCrtFilterAnew()
}

beforeEach(() => {
  window.localStorage.clear()
  reload()
})
afterEach(() => vi.restoreAllMocks())

const filterOfThePage = () => document.documentElement.dataset.crt

test('the CRT filter is on until the device switches it off', async () => {
  render(
    <LookOfTheScreen look="pixel">
      <CrtFilterSetting />
    </LookOfTheScreen>,
  )
  expect(filterOfThePage()).toBe('on')

  await userEvent.click(screen.getByRole('checkbox', { name: 'CRT-Filter' }))

  expect(filterOfThePage()).toBe('off')
  expect(screen.getByRole('checkbox', { name: 'CRT-Filter' })).not.toBeChecked()
})

test('the choice outlasts a reload, and the filter can be switched on again', async () => {
  const page = (
    <LookOfTheScreen look="pixel">
      <CrtFilterSetting />
    </LookOfTheScreen>
  )
  const { unmount } = render(page)
  await userEvent.click(screen.getByRole('checkbox', { name: 'CRT-Filter' }))
  unmount()
  reload()
  render(page)
  expect(filterOfThePage()).toBe('off')

  await userEvent.click(screen.getByRole('checkbox', { name: 'CRT-Filter' }))

  expect(filterOfThePage()).toBe('on')
})

test('without storage the filter can still be switched off', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('no storage')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('no storage')
  })
  reload()
  render(
    <LookOfTheScreen look="pixel">
      <CrtFilterSetting />
    </LookOfTheScreen>,
  )
  expect(filterOfThePage()).toBe('on')

  await userEvent.click(screen.getByRole('checkbox', { name: 'CRT-Filter' }))

  expect(filterOfThePage()).toBe('off')
})

test('Trickfilm offers no CRT filter', () => {
  render(
    <LookOfTheScreen look="animated">
      <CrtFilterSetting />
    </LookOfTheScreen>,
  )

  expect(screen.queryByRole('checkbox', { name: 'CRT-Filter' })).not.toBeInTheDocument()
})
