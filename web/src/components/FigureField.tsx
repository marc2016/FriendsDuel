import { Dialog } from 'radix-ui'
import { useState } from 'react'
import { AvatarBuilder } from '@/avatar/AvatarBuilder'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { Button } from '@/components/ui/button'
import type { Avatar, Team } from '@/generated/messages'
import { DIALOG_PANEL_ON_WIDE_SCREENS } from '@/lib/dialogPanel'

type FigureFieldProps = {
  avatar: Avatar
  team?: Team
  onChange: (avatar: Avatar) => void
}

export function FigureField({ avatar, team, onChange }: FigureFieldProps) {
  const [draft, setDraft] = useState<Avatar | null>(null)

  return (
    <Dialog.Root open={draft !== null} onOpenChange={(open) => setDraft(open ? avatar : null)}>
      <div className="flex items-center gap-4">
        <div className="w-16 shrink-0">
          <AvatarFigure avatar={avatar} team={team} name="Deine Figur" />
        </div>
        <Dialog.Trigger asChild>
          <Button type="button" variant="secondary">
            Figur bearbeiten
          </Button>
        </Dialog.Trigger>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-md md:max-w-3xl flex-col gap-4 overflow-y-auto bg-background px-4 py-6 text-foreground ${DIALOG_PANEL_ON_WIDE_SCREENS}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Dialog.Title className="min-w-0 font-display text-2xl tracking-wide uppercase min-[400px]:text-3xl">
              Figur
            </Dialog.Title>
            <div className="flex gap-2">
              <Dialog.Close asChild>
                <Button type="button" variant="secondary">
                  Abbrechen
                </Button>
              </Dialog.Close>
              <Button
                type="button"
                onClick={() => {
                  if (draft) {
                    onChange(draft)
                  }
                  setDraft(null)
                }}
              >
                Fertig
              </Button>
            </div>
          </div>
          {draft && <AvatarBuilder avatar={draft} team={team} onChange={setDraft} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
