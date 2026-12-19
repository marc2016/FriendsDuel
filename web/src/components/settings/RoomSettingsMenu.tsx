import { Dialog, Tabs } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { PlayersSection, type PlayerControls } from './PlayersSection'
import { PointsSection, type ScoreControls } from './PointsSection'
import { PlaylistSection, type PlaylistControls } from './PlaylistSection'
import { RoomSection, type RoomControls } from './RoomSection'
import { DIALOG_PANEL_ON_WIDE_SCREENS } from '@/lib/dialogPanel'

export type SettingsControls = RoomControls & PlaylistControls & PlayerControls & ScoreControls

type RoomSettingsMenuProps = {
  room: RoomView
  controls: SettingsControls
  problem?: string
}

export function RoomSettingsMenu({ room, controls, problem }: RoomSettingsMenuProps) {
  const sections: [string, ReactNode][] = [
    ['Raum', <RoomSection room={room} controls={controls} />],
    ['Playlist', <PlaylistSection room={room} controls={controls} />],
    ['Spieler', <PlayersSection room={room} controls={controls} />],
    ['Punkte', <PointsSection room={room} controls={controls} />],
  ]
  const [section, showSection] = useState(sections[0][0])
  // The playlist is the editor of the whole evening and takes the whole screen.
  const wide = section === 'Playlist'
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="outline">Einstellungen</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`settings-menu fixed inset-0 z-50 mx-auto flex w-full ${wide ? 'max-w-6xl' : 'max-w-md md:max-w-2xl'} flex-col gap-4 overflow-y-auto bg-background px-4 py-6 text-foreground ${DIALOG_PANEL_ON_WIDE_SCREENS}`}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="min-w-0 font-display text-2xl tracking-wide uppercase min-[400px]:text-3xl">
              Einstellungen
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary">Schließen</Button>
            </Dialog.Close>
          </div>
          <Tabs.Root value={section} onValueChange={showSection} className="flex flex-col gap-4">
            <Tabs.List aria-label="Abschnitte" className="flex flex-wrap gap-2">
              {sections.map(([name]) => (
                <Tabs.Trigger
                  key={name}
                  value={name}
                  className="h-10 rounded-md border border-input px-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  {name}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {sections.map(([name, content]) => (
              <Tabs.Content key={name} value={name} className="flex flex-col gap-4">
                {content}
                {problem && <Problem>{problem}</Problem>}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
