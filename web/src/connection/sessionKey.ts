const STORAGE_NAME = 'friendsduel.sessionKey'

export function rememberSessionKey(sessionKey: string) {
  window.localStorage.setItem(STORAGE_NAME, sessionKey)
}

export function rememberedSessionKey() {
  return window.localStorage.getItem(STORAGE_NAME)
}

// Another tab may hold a seat with a newer key meanwhile; that key stays.
export function forgetSessionKey(sessionKey: string | undefined) {
  if (sessionKey === undefined || rememberedSessionKey() === sessionKey) {
    window.localStorage.removeItem(STORAGE_NAME)
  }
}
