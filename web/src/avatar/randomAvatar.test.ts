import { randomAvatar } from './randomAvatar'

describe('randomAvatar', () => {
  it('takes the first part of every list when the dice always show the lowest number', () => {
    expect(randomAvatar(() => 0)).toEqual({
      build: 'SLIM',
      skin: 'PORCELAIN',
      hair: 'BALD',
      hairColour: 'DARK_BROWN',
      top: 'TEE',
      topColour: 'WHITE',
      extras: [],
    })
  })
})
