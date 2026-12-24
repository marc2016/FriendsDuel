import { RANDOM_NICKNAMES, randomNickname } from './randomNickname'

describe('randomNickname', () => {
  it('only makes nicknames of 2 to 20 characters, none of them twice', () => {
    expect(RANDOM_NICKNAMES.filter((name) => name.length < 2 || name.length > 20)).toEqual([])
    expect(new Set(RANDOM_NICKNAMES).size).toBe(RANDOM_NICKNAMES.length)
    expect(RANDOM_NICKNAMES).toContain(randomNickname())
  })
})
