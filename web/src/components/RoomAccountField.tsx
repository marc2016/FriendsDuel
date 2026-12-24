import { Dialog } from 'radix-ui'
import type { SignedInPlayer } from '@/account/account'
import { AccountForm } from '@/components/AccountForm'
import { CrtFilterSetting } from '@/components/settings/CrtFilterSetting'
import { Button } from '@/components/ui/button'
import { DIALOG_PANEL_ON_WIDE_SCREENS } from '@/lib/dialogPanel'
import { useLook } from '@/looks/lookContext'

type RoomAccountFieldProps = {
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  onSignOut: () => void
  account?: SignedInPlayer
  problem?: string
}

export function RoomAccountField({
  onRegister,
  onSignIn,
  onSignOut,
  account,
  problem,
}: RoomAccountFieldProps) {
  const look = useLook()
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="secondary">Konto</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-md md:max-w-xl flex-col gap-4 overflow-y-auto bg-background px-4 py-6 text-foreground ${DIALOG_PANEL_ON_WIDE_SCREENS}`}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="min-w-0 font-display text-2xl tracking-wide uppercase min-[400px]:text-3xl">
              Konto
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
                Du spielst auf deinem Platz weiter. Deinem Konto gehört erst ein Platz, mit dem du
                angemeldet beitrittst.
              </p>
              <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
            </>
          )}
          {look === 'pixel' && (
            <section
              aria-label="Bild"
              className="rounded-lg border bg-card p-5 text-card-foreground"
            >
              <CrtFilterSetting />
            </section>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
