import { Dialog } from 'radix-ui'
import type { SignedInPlayer } from '@/account/account'
import { AccountForm } from '@/components/AccountForm'
import { useCloseMenu } from '@/components/PhoneMenu'
import { PixelIcon } from '@/components/settings/PixelIcon'
import { CrtFilterSetting } from '@/components/settings/CrtFilterSetting'
import { OwnLookSetting } from '@/components/settings/OwnLookSetting'
import { Button } from '@/components/ui/button'
import { DIALOG_PANEL_ON_WIDE_SCREENS } from '@/lib/dialogPanel'

type RoomAccountFieldProps = {
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  onSignOut: () => void
  account?: SignedInPlayer
  problem?: string
  /** Before the player has a seat, signing in decides whom the next one belongs to. */
  beforeJoining?: boolean
  /** Opens from a small icon, for the wall and the bar of a large screen. */
  small?: boolean
  /** A problem belongs to where it came up, so it goes when the dialog opens or closes. */
  onDismissProblem?: () => void
}

const NAME = 'Konto'

/**
 * The dialog "Konto" with the account of the player and what applies to this device alone, on every
 * way into a game and in it (issue 454).
 */
export function RoomAccountField({
  onRegister,
  onSignIn,
  onSignOut,
  account,
  problem,
  beforeJoining = false,
  small = false,
  onDismissProblem,
}: RoomAccountFieldProps) {
  const closeMenu = useCloseMenu()
  return (
    <Dialog.Root
      onOpenChange={(open) => {
        onDismissProblem?.()
        if (!open) closeMenu()
      }}
    >
      <Dialog.Trigger asChild>
        {small ? (
          <Button variant="secondary" aria-label={NAME} title={NAME} className="size-11 px-0">
            <PixelIcon name="players" className="size-6 text-gold" />
          </Button>
        ) : (
          <Button variant="secondary">{NAME}</Button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          // With the focus back on the icon, the space bar of a game would press it again.
          onCloseAutoFocus={small ? (event) => event.preventDefault() : undefined}
          className={`settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-md md:max-w-xl flex-col gap-4 overflow-y-auto bg-background px-4 py-6 text-foreground ${DIALOG_PANEL_ON_WIDE_SCREENS}`}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="min-w-0 font-display text-2xl tracking-wide uppercase min-[400px]:text-3xl">
              {NAME}
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary">Schließen</Button>
            </Dialog.Close>
          </div>
          {account ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-5 text-card-foreground">
              <p className="min-w-0 break-words">Angemeldet als {account.nickname}</p>
              <Button type="button" variant="secondary" onClick={onSignOut}>
                Abmelden
              </Button>
            </div>
          ) : (
            <>
              <p className="text-muted-foreground">
                {beforeJoining
                  ? 'Melde dich an, bevor du mitspielst, dann zählt der Abend für dein Konto. Ohne Konto spielst du als Gast.'
                  : 'Du spielst auf deinem Platz weiter. Deinem Konto gehört erst ein Platz, mit dem du angemeldet beitrittst.'}
              </p>
              <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
            </>
          )}
          <section
            aria-label="Bild"
            className="flex flex-col gap-4 rounded-lg border bg-card p-5 text-card-foreground"
          >
            <OwnLookSetting />
            <CrtFilterSetting />
          </section>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
