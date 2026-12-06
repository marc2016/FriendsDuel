import type { Avatar, ClientMessageUnion, SignedIn, SignedOut } from '@/generated/messages'

const STORAGE_NAME = 'friendsduel.signInKey'

export type SignedInPlayer = { username: string; nickname: string; avatar: Avatar | null }

export function rememberAccountFrom(message: SignedIn | SignedOut): SignedInPlayer | undefined {
  if (message.type === 'signedOut') {
    window.localStorage.removeItem(STORAGE_NAME)
    return undefined
  }
  if (message.signInKey) {
    window.localStorage.setItem(STORAGE_NAME, message.signInKey)
  }
  return { username: message.username, nickname: message.nickname, avatar: message.avatar }
}

export function resumeAccountMessage(): ClientMessageUnion | undefined {
  const signInKey = window.localStorage.getItem(STORAGE_NAME)
  return signInKey ? { type: 'resumeAccount', signInKey } : undefined
}
