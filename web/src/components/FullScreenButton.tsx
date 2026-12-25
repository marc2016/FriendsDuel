import { PixelIcon } from '@/components/settings/PixelIcon'
import { Button } from '@/components/ui/button'
import { fillScreenWithGameArea, shrinkGameArea, useFullGameArea } from '@/lib/fullGameArea'

/** Lets the game area fill the whole screen, and leads back (issue 338). */
export function FullScreenButton() {
  const full = useFullGameArea()
  return (
    <Button
      variant="secondary"
      aria-label={full ? 'Vollbild beenden' : 'Vollbild'}
      title={full ? 'Vollbild beenden' : 'Vollbild'}
      onClick={(event) => {
        // With the focus still on it, the space bar of a game would press it again.
        if (event.detail > 0) event.currentTarget.blur()
        if (full) shrinkGameArea()
        else fillScreenWithGameArea()
      }}
      className="full-screen-button size-11 px-0"
    >
      <PixelIcon name={full ? 'shrink' : 'expand'} className="size-6 text-gold" />
    </Button>
  )
}
