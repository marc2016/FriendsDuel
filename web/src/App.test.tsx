import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from './App'
import { FakeWebSocket } from './test/FakeWebSocket'

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocket', FakeWebSocket)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens a room over the server connection and then shows its lobby', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(FakeWebSocket.latest.url).toBe('ws://localhost:3000/ws')
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'openRoom', nickname: 'Marc', team: 'BLUE' },
    ])

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roomView',
        code: 'K7PQM',
        phase: 'LOBBY',
        teams: [
          { id: 'RED', name: 'Rot', players: [] },
          { id: 'BLUE', name: 'Blau', players: [{ nickname: 'Marc', admin: true, self: true }] },
        ],
      }),
    )

    expect(screen.getByLabelText('Raum-Code')).toHaveTextContent('K7PQM')
    expect(screen.queryByRole('button', { name: 'Raum eröffnen' })).not.toBeInTheDocument()
  })

  it('stays on the start page and shows the reason when the server rejects the attempt', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Spitzname'), 'M')
    await user.click(screen.getByRole('radio', { name: 'Rot' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
      }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
    )
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
  })

  it('tells the visitor when the server cannot be reached', async () => {
    const user = userEvent.setup()
    render(<App />)
    FakeWebSocket.latest.readyState = FakeWebSocket.CONNECTING
    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Rot' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Keine Verbindung zum Server.')
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('closes a connection that is still being established only once it is open', () => {
    const { unmount } = render(<App />)
    const connection = FakeWebSocket.latest
    connection.readyState = FakeWebSocket.CONNECTING

    unmount()
    expect(connection.readyState).toBe(FakeWebSocket.CONNECTING)

    connection.readyState = FakeWebSocket.OPEN
    connection.dispatchEvent(new Event('open'))
    expect(connection.readyState).toBe(FakeWebSocket.CLOSED)
  })
})
