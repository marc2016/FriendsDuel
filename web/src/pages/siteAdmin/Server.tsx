import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SiteSettingsView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Notice, Section, SwitchCard } from '@/pages/siteAdmin/parts'

const MAX_LENGTH = 200

export type ServerControls = {
  onSwitchMaintenance: (enabled: boolean) => void
  onSendAnnouncement: (text: string) => void
}

export function Server({
  siteSettings,
  rooms,
  connected,
  announcedTo,
  onSwitchMaintenance,
  onSendAnnouncement,
}: ServerControls & {
  siteSettings?: SiteSettingsView
  rooms: number
  connected: boolean
  announcedTo?: number
}) {
  const [text, setText] = useState('')
  const [answered, setAnswered] = useState(announcedTo)
  const textId = useId()
  // Only a sent announcement empties the field; a rejected one can be corrected.
  if (announcedTo !== answered) {
    setAnswered(announcedTo)
    if (announcedTo !== undefined) setText('')
  }

  function send(event: FormEvent) {
    event.preventDefault()
    onSendAnnouncement(text)
  }

  return (
    <Section title="Server">
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {siteSettings && (
          <SwitchCard
            title="Wartungsmodus"
            on={siteSettings.maintenance}
            onSwitch={onSwitchMaintenance}
          >
            Eingeschaltet kann niemand neue Räume öffnen. Laufende Abende gehen weiter, und
            Mitspieler können ihnen noch beitreten.
          </SwitchCard>
        )}
        <form
          aria-label="Durchsage"
          onSubmit={send}
          className={`flex min-w-0 flex-col gap-3 ${CARD}`}
        >
          <Label htmlFor={textId} className="font-semibold">
            Durchsage an alle Räume
          </Label>
          <Input
            id={textId}
            value={text}
            maxLength={MAX_LENGTH}
            onChange={(event) => setText(event.target.value)}
            autoComplete="off"
          />
          <p className="text-sm text-muted-foreground tabular-nums">
            {text.length} von {MAX_LENGTH} Zeichen. Erscheint auf allen Handys und Fernsehern.
          </p>
          <Button
            type="submit"
            className="self-start"
            disabled={!connected || rooms === 0 || text.trim() === ''}
          >
            {rooms === 1 ? 'An 1 Raum senden' : `An ${rooms} Räume senden`}
          </Button>
          {announcedTo !== undefined && (
            <Notice>
              {announcedTo === 1
                ? 'Durchsage an 1 Raum gesendet.'
                : `Durchsage an ${announcedTo} Räume gesendet.`}
            </Notice>
          )}
        </form>
      </div>
    </Section>
  )
}
