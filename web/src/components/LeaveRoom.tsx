import { Dialog } from 'radix-ui'
import { useCloseMenu } from '@/components/PhoneMenu'
import { PixelIcon } from '@/components/settings/PixelIcon'
import { Button } from '@/components/ui/button'
import { useLeavingRoom } from '@/connection/leavingRoom'

const NAME = 'Raum verlassen'

/**
 * The way out of the room, in every phase (issue 462). In the lobby it leaves at once; during an
 * evening it asks first, because a wrong tap would cost the seat in the running game.
 */
export function LeaveRoomButton({
  className,
  size,
  icon = false,
}: {
  className?: string
  size?: 'sm'
  /** A sign alone, for the bar of a large screen that shares its row with the controls of a game. */
  icon?: boolean
}) {
  const leaving = useLeavingRoom()
  const closeMenu = useCloseMenu()
  if (!leaving) return null
  const look = {
    variant: 'secondary' as const,
    size,
    className: icon ? 'size-11 px-0' : className,
    ...(icon && { 'aria-label': NAME, title: NAME }),
  }
  const label = icon ? <PixelIcon name="leave" className="size-6 text-gold" /> : NAME
  if (!leaving.duringEvening) {
    return (
      <Button
        {...look}
        onClick={() => {
          leaving.leave()
          closeMenu()
        }}
      >
        {label}
      </Button>
    )
  }
  return (
    <Dialog.Root onOpenChange={(open) => !open && closeMenu()}>
      <Dialog.Trigger asChild>
        <Button {...look}>{label}</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-(--outline)/80" />
        <Dialog.Content
          role="alertdialog"
          className="panel fixed inset-x-4 top-1/2 z-50 mx-auto flex max-w-md -translate-y-1/2 flex-col gap-4 bg-card p-5 text-card-foreground"
        >
          <Dialog.Title className="font-display text-2xl tracking-wide uppercase">
            Raum wirklich verlassen?
          </Dialog.Title>
          <Dialog.Description>
            {leaving.plays
              ? 'Dein Platz im laufenden Spiel wird frei. Die anderen spielen ohne dich weiter.'
              : 'Die anderen spielen ohne dich weiter.'}
          </Dialog.Description>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" onClick={leaving.leave}>
              Ja, verlassen
            </Button>
            <Dialog.Close asChild>
              <Button variant="secondary">Abbrechen</Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
