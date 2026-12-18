// Spaces typed or pasted as thousands separators: plain, no-break, narrow no-break and thin.
const SEPARATORS = /[. \u00a0\u202f\u2009]/g

/** Groups digits in threes with a point: "2400000" → "2.400.000". */
export function groupDigits(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

/**
 * The digits of a raw input with points and spaces left out and leading zeros dropped down to
 * one, or null when the input holds any other character.
 */
export function digitsFromInput(raw: string): string | null {
  const digits = raw.replace(SEPARATORS, '')
  if (!/^\d*$/.test(digits)) {
    return null
  }
  return digits.replace(/^0+(?=\d)/, '')
}

/** Counts the digits in front of a position of a raw input. */
export function digitsBefore(raw: string, position: number) {
  return raw.slice(0, position).replace(/\D/g, '').length
}

/** The position in a formatted number right behind its count-th digit. */
export function caretAfterDigits(formatted: string, count: number) {
  if (count <= 0) {
    return 0
  }
  let seen = 0
  for (let position = 0; position < formatted.length; position++) {
    if (/\d/.test(formatted[position])) {
      seen++
      if (seen === count) {
        return position + 1
      }
    }
  }
  return formatted.length
}
