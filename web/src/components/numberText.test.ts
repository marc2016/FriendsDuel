import { caretAfterDigits, digitsBefore, digitsFromInput, groupDigits } from './numberText'

describe('groupDigits', () => {
  it.each([
    ['', ''],
    ['7', '7'],
    ['240', '240'],
    ['2400', '2.400'],
    ['2400000', '2.400.000'],
    ['999999999999', '999.999.999.999'],
    ['1000000000000', '1.000.000.000.000'],
  ])('shows %j as %j', (digits, shown) => {
    expect(groupDigits(digits)).toBe(shown)
  })
})

describe('digitsFromInput', () => {
  it.each([
    ['', ''],
    ['0', '0'],
    ['007', '7'],
    ['00', '0'],
    ['2.400', '2400'],
    ['2 400', '2400'],
    ['2\u00a0400', '2400'],
    ['2\u202f400\u2009000', '2400000'],
    ['2.4005', '24005'],
    ['999.999.999.999', '999999999999'],
  ])('takes %j as the digits %j', (raw, digits) => {
    expect(digitsFromInput(raw)).toBe(digits)
  })

  it.each(['2,5', '-3', 'etwa 2000', '2e3', '12a'])('rejects %j', (raw) => {
    expect(digitsFromInput(raw)).toBeNull()
  })
})

describe('caretAfterDigits', () => {
  it.each([
    ['2.400.000', 0, 0],
    ['2.400.000', 1, 1],
    ['2.400.000', 2, 3],
    ['2.400.000', 4, 5],
    ['2.400.000', 5, 7],
    ['2.400.000', 7, 9],
    ['', 3, 0],
  ])('in %j after %i digits is %i', (formatted, count, caret) => {
    expect(caretAfterDigits(formatted, count)).toBe(caret)
  })
})

describe('digitsBefore', () => {
  it('counts only digits in front of the position', () => {
    expect(digitsBefore('2.400.000', 5)).toBe(4)
    expect(digitsBefore('2.400.000', 0)).toBe(0)
  })
})
