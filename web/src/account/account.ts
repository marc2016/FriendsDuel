import type { Avatar, ClientMessageUnion, SignedIn, SignedOut } from '@/generated/messages'
import { keyOfDevice } from '@/lib/keyOfDevice'

const signInKey = keyOfDevice('account')

export type SignedInPlayer = { username: string; nickname: string; avatar: Avatar | null }

export function rememberAccountFrom(message: SignedIn | SignedOut): SignedInPlayer | undefined {
  if (message.type === 'signedOut') {
    signInKey.forget()
    return undefined
  }
  signInKey.keep(message.signInKey)
  return { username: message.username, nickname: message.nickname, avatar: message.avatar }
}

export function resumeAccountMessage(): ClientMessageUnion | undefined {
  const key = signInKey.remembered()
  return key ? { type: 'resumeAccount', signInKey: key } : undefined
}
