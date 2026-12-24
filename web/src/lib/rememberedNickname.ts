const STORAGE_NAME = 'friendsduel.nickname'

// Browsers that allow the page no storage throw; the nickname is then simply not remembered.
export function rememberNickname(nickname: string) {
  try {
    window.localStorage.setItem(STORAGE_NAME, nickname)
  } catch {
    return
  }
}

export function rememberedNickname(): string | undefined {
  try {
    return window.localStorage.getItem(STORAGE_NAME) ?? undefined
  } catch {
    return undefined
  }
}
