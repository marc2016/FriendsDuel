/** Whether this device wants no title music, apart from the sound of the spectator view. */
const STORAGE_NAME = 'friendsduel.musicMuted'

// Browsers that allow the page no storage throw; the choice then holds until the page is reloaded.
export function rememberedMusicMuted() {
  try {
    return window.localStorage.getItem(STORAGE_NAME) === 'true'
  } catch {
    return false
  }
}

export function rememberMusicMuted(muted: boolean) {
  try {
    window.localStorage.setItem(STORAGE_NAME, String(muted))
  } catch {
    // Not remembered, see above.
  }
}
