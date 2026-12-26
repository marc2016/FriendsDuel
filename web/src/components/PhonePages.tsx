import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

export type PhonePage = {
  title: string
  content: ReactNode
  /** What the player still has to do on this page; from the other pages a button leads there. */
  waiting?: string
}

/**
 * Parts of a game that together are too long for a phone, one at a time (issue 287): the player
 * turns the pages with two buttons instead of scrolling. Where even a large screen is too small, as
 * for the words of ten players (issue 225), it has the pages as well.
 */
export function PhonePages({ label, pages }: { label: string; pages: PhonePage[] }) {
  const [turned, turnTo] = useState(0)
  const shown = Math.min(turned, pages.length - 1)
  if (pages.length === 0) return null
  const waiting = pages.findIndex((page, index) => page.waiting && index !== shown)
  return (
    <section aria-label={label} className="flex flex-col gap-2">
      <nav aria-label={`${label}: Seiten`} className="flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          aria-label="Vorige Seite"
          className="size-11 px-0 text-xl"
          disabled={shown === 0}
          onClick={() => turnTo(shown - 1)}
        >
          <span aria-hidden="true">◀</span>
        </Button>
        <p aria-live="polite" className="min-w-0 text-center leading-tight">
          <span className="font-display tracking-[0.1em] text-gold uppercase wrap-anywhere">
            {pages[shown].title}
          </span>
          <span className="block text-sm text-muted-foreground">
            {shown + 1} von {pages.length}
          </span>
        </p>
        <Button
          variant="secondary"
          aria-label="Nächste Seite"
          className="size-11 px-0 text-xl"
          disabled={shown === pages.length - 1}
          onClick={() => turnTo(shown + 1)}
        >
          <span aria-hidden="true">▶</span>
        </Button>
      </nav>
      {waiting !== -1 && (
        <Button size="sm" className="self-center" onClick={() => turnTo(waiting)}>
          {pages[waiting].waiting}: {pages[waiting].title}
        </Button>
      )}
      {pages[shown].content}
    </section>
  )
}
