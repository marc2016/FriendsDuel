import { useContext } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TitleMusicContext } from '@/sound/useTitleMusic'

/** Mutes the title music and brings it back. Shows nothing where none plays. */
export function MusicSwitch({ className }: { className?: string }) {
  const { choice, toggle } = useContext(TitleMusicContext)
  if (!choice) return null
  return (
    <Button
      type="button"
      variant="secondary"
      data-music-switch=""
      aria-label={choice === 'on' ? 'Musik stumm schalten' : 'Musik einschalten'}
      onClick={toggle}
      className={cn('size-11 px-0 text-xl', className)}
    >
      <span aria-hidden="true">{choice === 'on' ? '🔊' : '🔇'}</span>
    </Button>
  )
}
