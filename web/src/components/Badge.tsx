import type { ReactNode } from 'react'

// A badge with a symbol shows its text only where its seat on a podium holds the longest badge
// text, "Raum-Admin", in the widest typeface of the looks; elsewhere it shows the symbol, and
// screen readers read the text in both cases.
export function Badge({ children, symbol }: { children: string; symbol?: ReactNode }) {
  const look = 'rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground'
  if (!symbol) {
    return (
      <span data-testid="badge" className={look}>
        {children}
      </span>
    )
  }
  // As flex items, symbol and text stay within the badge, so contrast audits find its background
  // behind the text in every typeface.
  return (
    <span data-testid="badge" className={`inline-flex items-center ${look}`}>
      <span
        data-testid="badge-symbol"
        aria-hidden="true"
        className="inline-flex @min-[calc(6.25em+0.75rem)]/seat:hidden"
      >
        {symbol}
      </span>
      <span className="sr-only @min-[calc(6.25em+0.75rem)]/seat:not-sr-only">{children}</span>
    </span>
  )
}
