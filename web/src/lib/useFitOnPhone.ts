import { useLayoutEffect, type RefObject } from 'react'

/** From this step on nothing is left to give way; index.css says what each step takes away. */
export const TIGHTEST_FIT = 8

// A page that got shorter tries a looser step only now and then: a game with moving figures
// changes many times a second.
const LOOSEN_AFTER_MS = 300

/**
 * Keeps the page of a game within the screen of a phone, so that nobody has to scroll while
 * playing (issue 287). It sets `data-fit` on the element to the loosest step that fits: at 0
 * everything is shown, each further step makes the decoration smaller or leaves it out. While the
 * keyboard is open, only what it leaves of the screen counts. The height that counts is published
 * as `--screen-height`. A question on the full screen of a PC uses the same steps for the size of its
 * text (issue 338). `layout` names what else decides on the room, so that a change measures anew.
 */
export function useFitOnPhone(
  page: RefObject<HTMLElement | null>,
  active: boolean,
  layout?: unknown,
) {
  useLayoutEffect(() => {
    const element = page.current
    if (!active || !element) return
    let step = 0
    let loosenAt = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    const viewport = window.visualViewport

    const take = (next: number) => {
      step = next
      element.dataset.fit = String(next)
    }
    const fits = () => element.offsetHeight + footerHeight() <= Math.ceil(screenHeight())
    const tighten = () => {
      while (!fits() && step < TIGHTEST_FIT) take(step + 1)
    }
    const loosen = () => {
      loosenAt = Date.now() + LOOSEN_AFTER_MS
      take(0)
      tighten()
    }
    const onContent = () => {
      tighten()
      if (step === 0) return
      clearTimeout(timer)
      if (Date.now() >= loosenAt) loosen()
      else timer = setTimeout(loosen, loosenAt - Date.now())
    }
    const onScreen = () => {
      element.style.setProperty('--screen-height', `${screenHeight()}px`)
      loosen()
    }

    onScreen()
    const content = new MutationObserver(onContent)
    content.observe(element, { childList: true, characterData: true, subtree: true })
    const size = typeof ResizeObserver === 'function' ? new ResizeObserver(tighten) : null
    size?.observe(element)
    // Pictures and fonts arrive after the text around them.
    element.addEventListener('load', onContent, true)
    void document.fonts?.ready.then(onContent)
    viewport?.addEventListener('resize', onScreen)
    window.addEventListener('resize', onScreen)
    return () => {
      clearTimeout(timer)
      content.disconnect()
      size?.disconnect()
      element.removeEventListener('load', onContent, true)
      viewport?.removeEventListener('resize', onScreen)
      window.removeEventListener('resize', onScreen)
      element.style.removeProperty('--screen-height')
      delete element.dataset.fit
    }
  }, [page, active, layout])
}

/** The height of the bar at the bottom of a large screen, see FooterBar. */
function footerHeight() {
  return parseFloat(document.documentElement.style.getPropertyValue('--footer-height')) || 0
}

/** The height a page has on this screen, without the keyboard and whatever a zoom hides. */
function screenHeight() {
  const viewport = window.visualViewport
  return viewport ? viewport.height * viewport.scale : window.innerHeight
}
