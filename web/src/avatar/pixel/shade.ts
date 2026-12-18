const SHADE = 0.72

// The darker tone of a colour that pixel figures use along the lower and right edge of a part.
// A colour this web does not know stays unknown, so its pixels are left out.
export function shadeOf(colour: string | undefined): string | undefined {
  if (colour === undefined) {
    return undefined
  }
  const hex = /^#([0-9a-f]{6})$/i.exec(colour)
  if (hex) {
    const channels = hex[1].match(/../g)!.map((channel) =>
      Math.round(parseInt(channel, 16) * SHADE)
        .toString(16)
        .padStart(2, '0'),
    )
    return `#${channels.join('')}`
  }
  if (/^var\(--[\w-]+\)$/.test(colour)) {
    return `color-mix(in srgb, ${colour} ${SHADE * 100}%, black)`
  }
  return undefined
}
