import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FullScreenButton } from '@/components/FullScreenButton'
import { shrinkGameArea, useFullGameArea, useFullGameAreaWhile } from '@/lib/fullGameArea'

function Wall({ playing = true }: { playing?: boolean }) {
  useFullGameAreaWhile(playing)
  return (
    <div data-testid="wall" data-full={useFullGameArea() || undefined}>
      <FullScreenButton />
    </div>
  )
}

/** jsdom knows no full-screen mode, like the browser of an iPhone. */
function browserWithFullScreen() {
  let element: Element | null = null
  const change = (next: Element | null) => {
    element = next
    document.dispatchEvent(new Event('fullscreenchange'))
    return Promise.resolve()
  }
  const request = vi.fn(() => change(document.documentElement))
  const exit = vi.fn(() => change(null))
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
  Object.assign(document, { exitFullscreen: exit })
  Object.assign(document.documentElement, { requestFullscreen: request })
  return { request, exit }
}

afterEach(() => {
  act(shrinkGameArea)
  for (const [target, name] of [
    [document, 'fullscreenElement'],
    [document, 'exitFullscreen'],
    [document.documentElement, 'requestFullscreen'],
  ] as const) {
    Reflect.deleteProperty(target, name)
  }
})

const wall = () => screen.getByTestId('wall')
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

test('the button fills the screen with the game area and leads back', async () => {
  const browser = browserWithFullScreen()
  render(<Wall />)

  await press('Vollbild')
  expect(wall()).toHaveAttribute('data-full')
  expect(browser.request).toHaveBeenCalledOnce()

  await press('Vollbild beenden')
  expect(wall()).not.toHaveAttribute('data-full')
  expect(browser.exit).toHaveBeenCalledOnce()
})

test('Esc, which ends the full-screen mode of the browser, leads back as well', async () => {
  browserWithFullScreen()
  render(<Wall />)
  await press('Vollbild')

  await act(() => document.exitFullscreen())

  expect(wall()).not.toHaveAttribute('data-full')
})

test('without a full-screen mode, or when the browser refuses it, the area fills the window', async () => {
  const { unmount } = render(<Wall />)
  await press('Vollbild')
  expect(wall()).toHaveAttribute('data-full')
  act(shrinkGameArea)
  unmount()

  browserWithFullScreen().request.mockRejectedValue(new TypeError('refused'))
  render(<Wall />)
  await press('Vollbild')
  expect(wall()).toHaveAttribute('data-full')
})

test('a click leaves no focus on the button, so that the space bar belongs to the game', async () => {
  render(<Wall />)

  await press('Vollbild')

  expect(screen.getByRole('button', { name: 'Vollbild beenden' })).not.toHaveFocus()
})

test('the end of the evening leads back', async () => {
  const browser = browserWithFullScreen()
  const { rerender } = render(<Wall />)
  await press('Vollbild')

  rerender(<Wall playing={false} />)

  expect(wall()).not.toHaveAttribute('data-full')
  expect(browser.exit).toHaveBeenCalledOnce()
})
