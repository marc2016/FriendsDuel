import type { ReactNode } from 'react'

// A badge with a symbol shows its text only where its seat on a podium holds the longest badge
// text, "Raum-Admin", in the widest typeface of the looks; elsewhere it shows the symbol, and
// screen readers read the text in both cases.
export function Badge({ children, symbol }: { children: string; symbol?: ReactNode }) {
  return (
    <span
      data-testid="badge"
      className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground"
    >
      {symbol && (
        <span
          data-testid="badge-symbol"
          aria-hidden="true"
          className="inline-flex align-middle @min-[calc(6.25em+0.75rem)]/seat:hidden"
        >
          {symbol}
        </span>
      )}
      <span className={symbol ? 'sr-only @min-[calc(6.25em+0.75rem)]/seat:not-sr-only' : undefined}>
        {children}
      </span>
    </span>
  )
}
