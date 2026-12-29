import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import type { SnippetSound } from '@/rounds/musicQuiz/useSnippetPlayer'

/** "Tippe hier, um den Ton einzuschalten": the touch the browser waits for before it plays. */
export function SoundUnlock({ sound, soundOn }: { sound: SnippetSound; soundOn: boolean }) {
  if (!sound.available || !soundOn || !sound.locked) {
    return null
  }
  return (
    <Button
      type="button"
      data-stage-spot="sound-unlock"
      variant="secondary"
      className="w-full"
      onClick={(event: MouseEvent) => {
        event.stopPropagation()
        sound.unlock()
      }}
    >
      🔊 Tippe hier, um den Ton einzuschalten
    </Button>
  )
}

export function SoundSwitch({
  soundOn,
  onChange,
}: {
  soundOn: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <Button
      type="button"
      data-stage-spot="sound-switch"
      role="switch"
      aria-checked={soundOn}
      variant="secondary"
      size="sm"
      onClick={() => onChange(!soundOn)}
    >
      {soundOn ? '🔊' : '🔇'} Ton auf diesem Gerät: {soundOn ? 'an' : 'aus'}
    </Button>
  )
}
