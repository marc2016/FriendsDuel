import { ANY_AVATAR } from '@/test/rooms'
import { rememberAccountFrom, resumeAccountMessage } from './account'

describe('account', () => {
  beforeEach(() => window.localStorage.clear())

  it('remembers the sign-in key of a sign-in and resumes the account with it', () => {
    rememberAccountFrom({
      type: 'signedIn',
      signInKey: 'k3y',
      username: 'marc_l',
      nickname: 'marc_l',
      avatar: null,
    })

    expect(resumeAccountMessage()).toEqual({ type: 'resumeAccount', signInKey: 'k3y' })
  })

  it('forgets the sign-in key once signed out, so that it no longer resumes an account', () => {
    rememberAccountFrom({
      type: 'signedIn',
      signInKey: 'k3y',
      username: 'marc_l',
      nickname: 'marc_l',
      avatar: null,
    })

    rememberAccountFrom({ type: 'signedOut' })

    expect(resumeAccountMessage()).toBeUndefined()
  })

  it('holds the signed-in player with username, nickname and figure, and no one once signed out', () => {
    expect(
      rememberAccountFrom({
        type: 'signedIn',
        signInKey: 'k3y',
        username: 'marc_l',
        nickname: 'Marc',
        avatar: ANY_AVATAR,
      }),
    ).toEqual({ username: 'marc_l', nickname: 'Marc', avatar: ANY_AVATAR })
    expect(rememberAccountFrom({ type: 'signedOut' })).toBeUndefined()
  })

  it('keeps the remembered sign-in key when a resumed account comes back without one', () => {
    rememberAccountFrom({
      type: 'signedIn',
      signInKey: 'k3y',
      username: 'marc_l',
      nickname: 'marc_l',
      avatar: null,
    })

    rememberAccountFrom({
      type: 'signedIn',
      signInKey: null,
      username: 'marc_l',
      nickname: 'marc_l',
      avatar: null,
    })

    expect(resumeAccountMessage()).toEqual({ type: 'resumeAccount', signInKey: 'k3y' })
  })
})
