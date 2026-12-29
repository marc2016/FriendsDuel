/**
 * The quality level of the 3D show on this device: 0 low, 1 middle, 2 high. Godot measures itself and
 * lowers it, see stage3d/quality/; the page remembers it, so that the next evening starts with it.
 * With "fixed" in its place Godot does not measure, for tests on slow software graphics.
 */

const STORAGE_NAME = 'friendsduel.stage3d-quality'
const HIGHEST = 2

export function rememberedQuality() {
  try {
    const stored = window.localStorage.getItem(STORAGE_NAME)
    if (stored === 'fixed') return stored
    return stored !== null && /^[0-2]$/.test(stored) ? Number(stored) : HIGHEST
  } catch {
    return HIGHEST
  }
}

export function rememberQuality(level: number) {
  try {
    window.localStorage.setItem(STORAGE_NAME, String(level))
  } catch {
    // Without storage it is measured again next time.
  }
}
