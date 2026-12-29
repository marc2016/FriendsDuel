import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { ReportFlag } from '@/components/ReportProblem'
import { ShowSoundSwitch } from '@/components/ShowSoundSwitch'
import { SpectatorCount } from '@/components/SpectatorCount'
import { invitationLink } from '@/lib/invitation'
import { cn } from '@/lib/utils'

type FooterBarProps = {
  /** Controls at the left end, such as the buttons of the room admin. */
  start?: ReactNode
  /** What stands at the right end from md on, such as the invitation to the room. */
  end?: ReactNode
}

/**
 * The bar along the bottom edge that the lobby, the games and the pages between them share, each
 * with its own content (issue 202). It spans the whole width and always stays at the bottom of the
 * window. Its height is published as `--footer-height`, so that a page can keep its end clear of
 * it; the spacer does that at the end of the page. On a phone it shows only its controls, and it
 * steps aside while the keyboard is open for a field (see index.css).
 */
export function FooterBar({ start, end }: FooterBarProps) {
  const bar = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const shown = Boolean(start || end)
  const typing = useTypingInAField()

  useLayoutEffect(() => {
    const element = bar.current
    const measure = () => setHeight(element?.offsetHeight ?? 0)
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    if (element) observer?.observe(element)
    return () => observer?.disconnect()
  }, [shown])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--footer-height', `${height}px`)
    return () => {
      root.style.removeProperty('--footer-height')
    }
  }, [height])

  if (!shown) return null
  return (
    <>
      <div aria-hidden="true" style={{ height }} />
      <div
        ref={bar}
        data-testid="footer-bar"
        className={cn(
          'footer-bar fixed inset-x-0 bottom-0 z-30 border-t-2 border-border bg-card text-card-foreground',
          typing && 'footer-bar-typing',
          !start && 'max-md:hidden',
        )}
      >
        {/* The bar spans the window, its content the same width as the page above it (issue 208). */}
        <div className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 md:max-w-7xl md:flex-nowrap md:px-8 md:py-3">
          {start && (
            <div className="footer-bar-start flex flex-wrap items-center gap-2 max-md:w-full md:min-w-0 md:gap-3">
              {start}
            </div>
          )}
          {end && (
            <div className="footer-bar-end ml-auto hidden shrink-0 items-center gap-4 md:flex">
              {end}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

// A tap on a button below a field first takes the focus from the field; a bar that came back at once
// would catch the end of that tap. So it comes back only a moment after the field lost the focus.
const BACK_AFTER_TYPING_MS = 500

/** Whether the keyboard is open for a field, and for a moment longer. */
export function useTypingInAField() {
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLElement && target.matches('input, textarea')
    const onFocusIn = (event: FocusEvent) => {
      if (!isField(event.target)) return
      clearTimeout(timer)
      setTyping(true)
    }
    const onFocusOut = (event: FocusEvent) => {
      if (!isField(event.target)) return
      clearTimeout(timer)
      timer = setTimeout(() => setTyping(false), BACK_AFTER_TYPING_MS)
    }
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])
  return typing
}

/** The right end of the bar: link and code of the room for latecomers, and the way to report a problem. */
export function FooterInvitation({
  code,
  accountField,
}: {
  code: string
  accountField?: ReactNode
}) {
  return (
    <div className="flex items-center gap-4">
      <LeaveRoomButton icon />
      <SpectatorCount />
      {accountField}
      <ShowSoundSwitch />
      <ReportFlag />
      <section aria-label="Mitspieler einladen" className="flex items-center gap-4">
        <p className="hidden flex-col items-end text-sm leading-tight xl:flex">
          <span>Mitspieler einladen</span>
          <span className="invitation-link select-all">{invitationLink(code)}</span>
        </p>
        <p className="show-number font-display text-3xl tracking-widest text-gold">{code}</p>
      </section>
    </div>
  )
}
