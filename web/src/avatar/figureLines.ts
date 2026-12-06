// Finer and bolder lines keep their share of the outline the look draws. The browser takes calc()
// only as a style, not as the stroke-width attribute.
export function outlineTimes(share: number) {
  return {
    stroke: 'var(--figure-outline)',
    style: { strokeWidth: `calc(var(--figure-outline-width) * ${share})` },
  }
}

export const OUTLINE = outlineTimes(1)
export const BODY_TOP = 64
export const BODY_BOTTOM = 124
