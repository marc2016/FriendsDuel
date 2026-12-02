const STORAGE_NAME = 'friendsduel.spectatorMuted'

export function rememberedSpectatorMuted() {
  return window.localStorage.getItem(STORAGE_NAME) === 'true'
}

export function rememberSpectatorMuted(muted: boolean) {
  window.localStorage.setItem(STORAGE_NAME, String(muted))
}
