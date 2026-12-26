import { useContext } from 'react'
import { Button } from '@/components/ui/button'
import { OwnShowSoundContext } from '@/sound/useOwnShowSound'

const nameOf = (on: boolean) => (on ? 'Show-Klänge ausschalten' : 'Show-Klänge einschalten')
const iconOf = (on: boolean) => (on ? '🔊' : '🔇')

/** Switches the show sounds of this device, for the bar at the bottom of a large screen. */
export function ShowSoundSwitch() {
  const { on, toggle } = useContext(OwnShowSoundContext)
  if (on === undefined) return null
  return (
    <Button
      type="button"
      variant="secondary"
      aria-label={nameOf(on)}
      title={nameOf(on)}
      onClick={(event) => {
        // With the focus still on it, the space bar of a game would press it again.
        if (event.detail > 0) event.currentTarget.blur()
        toggle()
      }}
      className="size-11 px-0 text-xl"
    >
      <span aria-hidden="true">{iconOf(on)}</span>
    </Button>
  )
}

/** The same in words, for the menu of a phone. */
export function ShowSoundMenuButton({ onPressed }: { onPressed: () => void }) {
  const { on, toggle } = useContext(OwnShowSoundContext)
  if (on === undefined) return null
  return (
    <Button
      type="button"
      variant="secondary"
      onClick={() => {
        toggle()
        onPressed()
      }}
    >
      <span aria-hidden="true">{iconOf(on)} </span>
      {nameOf(on)}
    </Button>
  )
}
