// The seat that the start page returns to: the one taken or opened last.
const STORAGE_NAME = 'friendsduel.sessionKey'
// The seats by the code of their room, the newest last, so that the link of a room leads back to
// the seat in exactly that room.
const STORAGE_NAME_BY_ROOM = 'friendsduel.sessionKeysByRoom'
const MOST_ROOMS = 20

export function rememberSessionKey(sessionKey: string) {
  window.localStorage.setItem(STORAGE_NAME, sessionKey)
}

export function rememberedSessionKey() {
  return window.localStorage.getItem(STORAGE_NAME)
}

export function rememberSessionKeyOfRoom(roomCode: string, sessionKey: string) {
  const others = keysByRoom().filter(([code]) => code !== roomCode)
  saveKeysByRoom([...others, [roomCode, sessionKey]])
}

/** The key of the seat in this room, or else the last one, which may belong to another room. */
export function rememberedSessionKeyFor(roomCode: string) {
  const ofRoom = keysByRoom().find(([code]) => code === roomCode.toUpperCase())
  return ofRoom?.[1] ?? rememberedSessionKey()
}

export function forgetSessionKey(sessionKey: string) {
  if (rememberedSessionKey() === sessionKey) {
    window.localStorage.removeItem(STORAGE_NAME)
  }
  saveKeysByRoom(keysByRoom().filter(([, key]) => key !== sessionKey))
}

function keysByRoom(): [string, string][] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_NAME_BY_ROOM) ?? '[]')
    return Array.isArray(saved) ? (saved as [string, string][]) : []
  } catch {
    return []
  }
}

function saveKeysByRoom(keys: [string, string][]) {
  if (keys.length === 0) {
    window.localStorage.removeItem(STORAGE_NAME_BY_ROOM)
  } else {
    window.localStorage.setItem(STORAGE_NAME_BY_ROOM, JSON.stringify(keys.slice(-MOST_ROOMS)))
  }
}
