import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import type { NoticeFromSiteAdmin } from '@/generated/messages'
import { cn } from '@/lib/utils'

const HELP_SHOWN_MILLIS = 8_000
const ANNOUNCEMENT_ON_TV_MILLIS = 30_000

// What the site admin did in the room, or tells all rooms. Nobody can close it on the big screen,
// so it goes by itself there; on a phone an announcement stays until it was read.
export function SiteAdminNotice({
  notice,
  large,
  onDone,
}: {
  notice: NoticeFromSiteAdmin
  large: boolean
  onDone: () => void
}) {
  const staysUntilClosed = notice.announcement && !large
  useEffect(() => {
    if (staysUntilClosed) return
    const hiding = setTimeout(
      onDone,
      notice.announcement ? ANNOUNCEMENT_ON_TV_MILLIS : HELP_SHOWN_MILLIS,
    )
    return () => clearTimeout(hiding)
  }, [notice, staysUntilClosed, onDone])

  return (
    <div
      role="status"
      aria-label={notice.announcement ? 'Durchsage' : 'Hinweis'}
      className={cn(
        'fixed inset-x-0 top-4 z-70 mx-auto flex w-fit max-w-[min(100%-2rem,60rem)] items-center gap-4 border-2 border-gold bg-ink px-4 py-3 text-foreground motion-safe:animate-pop',
        large && 'lg:top-8 lg:border-4 lg:px-10 lg:py-6 lg:text-4xl',
        !staysUntilClosed && 'pointer-events-none',
      )}
    >
      <p className="min-w-0 font-semibold break-words">{notice.text}</p>
      {staysUntilClosed && (
        <Button size="sm" variant="secondary" onClick={onDone}>
          Schließen
        </Button>
      )}
    </div>
  )
}
