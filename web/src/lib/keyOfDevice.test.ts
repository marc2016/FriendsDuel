import { keyOfDevice } from './keyOfDevice'

const NAME = 'friendsduel.signInKey'

describe('keyOfDevice', () => {
  const put = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })))

  beforeEach(() => {
    put.mockClear()
    vi.stubGlobal('fetch', put)
    window.localStorage.clear()
    document.cookie = `${NAME}=; Path=/; Max-Age=0`
  })
  afterEach(() => vi.unstubAllGlobals())

  it('asks the server for a cookie with the key, once for each time the page is opened', () => {
    const key = keyOfDevice('account')

    key.keep('k3y')
    key.keep()

    expect(put).toHaveBeenCalledExactlyOnceWith('/device-keys/account', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: '{"key":"k3y"}',
    })
  })

  it('finds the key in the cookie after the browser emptied the local storage and stores it again', () => {
    document.cookie = `${NAME}=k3y; Path=/`
    const key = keyOfDevice('account')

    expect(key.remembered()).toBe('k3y')
    key.keep()

    expect(window.localStorage.getItem(NAME)).toBe('k3y')
  })

  it('forgets the key in both places', () => {
    document.cookie = `${NAME}=k3y; Path=/`
    const key = keyOfDevice('account')
    key.keep()

    key.forget()

    expect(key.remembered()).toBeUndefined()
    expect(document.cookie).not.toContain('k3y')
  })

  it('holds the key while the page is open when the browser allows no storage', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    const key = keyOfDevice('account')

    key.keep('k3y')

    expect(key.remembered()).toBe('k3y')
  })
})
