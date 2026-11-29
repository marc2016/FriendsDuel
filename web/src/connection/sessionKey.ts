const STORAGE_NAME = 'friendsduel.sessionKey'

export function rememberSessionKey(sessionKey: string) {
  window.localStorage.setItem(STORAGE_NAME, sessionKey)
}

export function rememberedSessionKey() {
  return window.localStorage.getItem(STORAGE_NAME)
}

export function forgetSessionKey() {
  window.localStorage.removeItem(STORAGE_NAME)
}
