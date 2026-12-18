import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const ROUND_TEXT_SIZES = [
  'caption',
  'label',
  'note',
  'detail',
  'line',
  'badge',
  'tile',
  'answer',
  'source',
]

const twMerge = extendTailwindMerge({
  extend: { theme: { text: ROUND_TEXT_SIZES.map((size) => `round-${size}`) } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
