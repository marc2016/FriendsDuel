export type CoverForm = 'portrait' | 'card' | 'wide'

/** Splits a name at the space that gives the most even two lines. */
export function linesOf(name: string): string[] {
  const words = name.split(' ')
  if (words.length < 2) return [name]
  let best = [name]
  let longest = Infinity
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const length = Math.max(...lines.map((line) => line.length))
    if (length < longest) {
      longest = length
      best = lines
    }
  }
  return best
}
