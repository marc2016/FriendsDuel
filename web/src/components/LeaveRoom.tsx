import { Dialog } from 'radix-ui'
import { useCloseMenu } from '@/components/PhoneMenu'
import { Button } from '@/components/ui/button'
import { useLeavingRoom } from '@/connection/leavingRoom'

const NAME = 'Raum verlassen'

/**
 * The way out of the room, in every phase (issue 462). In the lobby it leaves at once; during an
 * evening it asks first, because a wrong tap would cost the seat in the running game.
 */
export function LeaveRoomButton({ className, size }: { className?: string; size?: 'sm' }) {
  const leaving = useLeavingRoom()
  const closeMenu = useCloseMenu()
  if (!leaving) return null
  if (!leaving.duringEvening) {
    return (
      <Button
        variant="secondary"
        size={size}
        className={className}
        onClick={() => {
          leaving.leave()
          closeMenu()
        }}
      >
        {NAME}
      </Button>
    )
  }
  return (
    <Dialog.Root onOpenChange={(open) => !open && closeMenu()}>
      <Dialog.Trigger asChild>
        <Button variant="secondary" size={size} className={className}>
          {NAME}
        </Button>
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
            Dein Platz im laufenden Spiel wird frei. Die anderen spielen ohne dich weiter.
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
