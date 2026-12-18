// The colours a part of a pixel figure is painted in, one per rectangle.
export function coloursOf(part: Element) {
  return [...part.querySelectorAll('rect')].map((rect) => rect.getAttribute('fill'))
}
