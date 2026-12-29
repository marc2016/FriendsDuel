// Browsers on televisions, streaming sticks and boxes, by what they call themselves.
const TELEVISION =
  /smart-?tv|hbbtv|web0s|netcast|tizen.+tv|googletv|google tv|android ?tv|bravia|crkey|\baft[a-z]/i

export function isTelevision(userAgent = window.navigator.userAgent) {
  return TELEVISION.test(userAgent)
}

/**
 * Many televisions give a page only 960 × 540 or 1280 × 720 and enlarge it, where the spectator
 * view would fall back to the layout for small windows and need scrolling. Laid out as 1920 wide,
 * the whole view fits and shows at the size it is made for.
 */
export function layOutForTelevision() {
  if (!isTelevision() || window.innerWidth >= 1920) return
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=1920')
}
