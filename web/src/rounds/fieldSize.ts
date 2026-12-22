import type { CSSProperties } from 'react'

/**
 * The size of a playing field on the own screen: as large as the wall allows for its ratio of width
 * to height, beside `rest` rem of lines above and below it (class `studio-field`).
 */
export function fieldSize(ratio: number, rest: number) {
  return { '--field-ratio': ratio, '--field-rest': `${rest}rem` } as CSSProperties
}
