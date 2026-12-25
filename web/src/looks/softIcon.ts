const DRAWINGS = import.meta.glob<string>('./softIcons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// Lights a flat drawing from the top left, like the figures of Trickfilm, and lays a soft shade
// below it.
const LIGHT = `<defs><filter id="light" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="bump"/><feSpecularLighting in="bump" surfaceScale="3.5" specularConstant=".7" specularExponent="17" lighting-color="#fff" result="shine"><fePointLight x="8" y="-16" z="46"/></feSpecularLighting><feComposite in="shine" in2="SourceAlpha" operator="in" result="shine"/><feOffset in="SourceAlpha" dy="1.8" result="below"/><feGaussianBlur in="below" stdDeviation="1.3" result="below"/><feFlood flood-color="#0a0832" flood-opacity=".5"/><feComposite in2="below" operator="in" result="shade"/><feMerge><feMergeNode in="shade"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shine"/></feMerge></filter></defs>`

// Melts the pixels of an icon into round shapes, for a game without a drawing of its own.
const MELT = `<defs><filter id="light" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.55"/><feComponentTransfer><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer></filter></defs>`

function innerOf(source: string) {
  return source.slice(source.indexOf('>', source.indexOf('<svg')) + 1, source.lastIndexOf('</svg>'))
}

/**
 * The soft icon of a round type for Trickfilm as an SVG, from its drawing under softIcons/, or else
 * from its pixel icon with the pixels melted together.
 */
export function softIconOf(roundType: string, pixelIcon: string): string {
  const drawing = DRAWINGS[`./softIcons/${roundType}.svg`]
  return drawing === undefined
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 18 18">${MELT}<g filter="url(#light)">${innerOf(pixelIcon)}</g></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 70 70">${LIGHT}<g filter="url(#light)">${innerOf(drawing)}</g></svg>`
}
