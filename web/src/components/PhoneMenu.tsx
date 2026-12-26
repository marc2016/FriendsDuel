import { Dialog } from 'radix-ui'
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { ShowSoundMenuButton } from '@/components/ShowSoundSwitch'
import { SpectatorCount } from '@/components/SpectatorCount'
import { PixelIcon } from '@/components/settings/PixelIcon'
import { Button } from '@/components/ui/button'

const CloseMenu = createContext<(() => void) | null>(null)

/** Closes the menu of a phone that this control stands in; nothing outside such a menu. */
export function useCloseMenu() {
  return useContext(CloseMenu) ?? doNothing
}

const doNothing = () => {}

type PhoneMenuProps = {
  /** 'admin' carries the crown of the room admin. */
  kind: 'admin' | 'player'
  children: ReactNode
}

/**
 * The controls a phone has no room for, behind one small button (issue 287). They open from the
 * bottom edge, within reach of the thumb, and the menu closes once one of them is pressed.
 */
export function PhoneMenu({ kind, children }: PhoneMenuProps) {
  const [open, setOpen] = useState(false)
  const name = kind === 'admin' ? 'Admin-Menü' : 'Menü'
  const icon = kind === 'admin' ? 'crown' : 'menu'
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="secondary" aria-label={name} className="size-11 px-0">
          <PixelIcon name={icon} className="size-6 text-gold" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="phone-menu fixed inset-x-0 bottom-0 z-50 border-t-4 border-gold bg-card text-card-foreground"
        >
          <header className="flex items-center gap-3">
            <PixelIcon name={icon} className="size-6 text-gold" />
            <Dialog.Title className="flex-1 font-display text-2xl tracking-widest text-gold uppercase">
              {name}
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary" aria-label="Menü schließen" className="size-11 px-0">
                <span aria-hidden="true" className="font-display text-2xl">
                  ✕
                </span>
              </Button>
            </Dialog.Close>
          </header>
          <SpectatorCount inWords />
          <CloseMenu value={() => setOpen(false)}>
            {children}
            <ShowSoundMenuButton onPressed={() => setOpen(false)} />
          </CloseMenu>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** A button that does its work at once and closes the menu it stands in, if any. */
export function MenuButton({ onClick, ...props }: ComponentProps<typeof Button>) {
  const closeMenu = useCloseMenu()
  return (
    <Button
      variant="secondary"
      {...props}
      onClick={(event) => {
        onClick?.(event)
        closeMenu()
      }}
    />
  )
}
