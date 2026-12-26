/** Whether this device plays the show sounds for its player, apart from the television's choice. */
const STORAGE_NAME = 'friendsduel.ownShowSound'

// Browsers that allow the page no storage throw; the choice then holds until the page is reloaded.
export function rememberedOwnShowSound() {
  try {
    return window.localStorage.getItem(STORAGE_NAME) === 'true'
  } catch {
    return false
  }
}

export function rememberOwnShowSound(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_NAME, String(on))
  } catch {
    // Not remembered, see above.
  }
}
