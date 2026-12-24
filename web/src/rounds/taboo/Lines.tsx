import type { TabooLine } from '@/generated/messages'
import { cn } from '@/lib/utils'

/** The typed hints of the explainer and the guesses that missed, for the running card. */
export function Lines({ lines, className }: { lines: TabooLine[]; className?: string }) {
  if (lines.length === 0) {
    return null
  }
  return (
    <ol
      aria-label="Hinweise und Tipps"
      className={cn('latest-on-phones flex flex-col gap-1', className)}
    >
      {lines.map((line, index) => (
        <li
          key={index}
          className={cn(
            'rounded-lg px-3 py-1 wrap-anywhere',
            line.hint ? 'panel-quiet font-semibold' : 'text-muted-foreground',
          )}
        >
          {line.hint
            ? `${line.player}: ${line.text}`
            : `${line.player} tippt „${line.text}“ – daneben`}
        </li>
      ))}
    </ol>
  )
}
