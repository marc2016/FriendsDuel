import { Dialog, Tabs } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { useCloseMenu } from '@/components/PhoneMenu'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { GamesSection } from './GamesSection'
import { PixelIcon, type PixelIconName } from './PixelIcon'
import { PlayersSection, type PlayerControls } from './PlayersSection'
import { PointsSection, type ScoreControls } from './PointsSection'
import { PlaylistSection, type PlaylistControls } from './PlaylistSection'
import type { RatingControls } from './RatingSetting'
import { RoomSection, type RoomControls } from './RoomSection'

export type SettingsControls = RoomControls &
  PlaylistControls &
  RatingControls &
  PlayerControls &
  ScoreControls

type RoomSettingsMenuProps = {
  room: RoomView
  controls: SettingsControls
  problem?: string
}

type Section = {
  name: string
  icon: PixelIconName
  count?: number
  content: ReactNode
}

/**
 * The dialog of the room admin, "Spielleitung": a menu with pixel icons on the left, a rail on
 * phones, and the chosen part on the right. Every change is sent at once; nothing waits for a
 * button.
 */
export function RoomSettingsMenu({ room, controls, problem }: RoomSettingsMenuProps) {
  const closeMenu = useCloseMenu()
  const [section, showSection] = useState('Raum')
  const [round, showRound] = useState(0)
  const players = room.teams.reduce((sum, team) => sum + team.players.length, 0)
  const sections: Section[] = [
    { name: 'Raum', icon: 'room', content: <RoomSection room={room} controls={controls} /> },
    {
      name: 'Playlist',
      icon: 'playlist',
      count: room.playlist.length,
      content: (
        <PlaylistSection
          room={room}
          controls={controls}
          onEditEntry={(position) => {
            showRound(position)
            showSection('Spiele')
          }}
        />
      ),
    },
    {
      name: 'Spiele',
      icon: 'games',
      content: (
        <GamesSection room={room} controls={controls} round={round} onShowRound={showRound} />
      ),
    },
    {
      name: 'Spieler',
      icon: 'players',
      count: players,
      content: <PlayersSection room={room} controls={controls} />,
    },
    { name: 'Punkte', icon: 'points', content: <PointsSection room={room} controls={controls} /> },
  ]
  return (
    <Dialog.Root onOpenChange={(open) => !open && closeMenu()}>
      <Dialog.Trigger asChild>
        <Button variant="secondary">Einstellungen</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-6xl flex-col bg-background text-foreground md:inset-4 md:frame md:shadow-(--panel-shadow) lg:inset-8"
        >
          <header className="flex items-center gap-3 border-b-4 border-(--frame-right) px-4 py-3">
            <PixelIcon name="content" className="size-7 text-gold" />
            <Dialog.Title className="min-w-0 flex-1 font-display text-2xl tracking-widest uppercase min-[400px]:text-3xl">
              Spielleitung
            </Dialog.Title>
            <span
              aria-label={`Raum-Code ${room.code}`}
              className="hidden border-4 border-gold px-2 py-0.5 font-display text-xl tracking-widest text-gold sm:inline"
            >
              {room.code}
            </span>
            <Dialog.Close asChild>
              <Button variant="secondary" aria-label="Schließen" className="size-11 px-0">
                <span aria-hidden="true" className="font-display text-2xl">
                  ✕
                </span>
              </Button>
            </Dialog.Close>
          </header>
          <Tabs.Root
            value={section}
            onValueChange={showSection}
            orientation="vertical"
            className="flex min-h-0 flex-1"
          >
            <Tabs.List
              aria-label="Abschnitte"
              className="flex w-20 shrink-0 flex-col gap-1 overflow-y-auto border-r-4 border-(--frame-right) bg-card py-4 md:w-52 md:px-2"
            >
              {sections.map(({ name, icon, count }) => (
                <Tabs.Trigger
                  key={name}
                  value={name}
                  className={cn(
                    'group relative flex flex-col items-center gap-1 px-1 py-2 text-xs font-semibold text-foreground outline-none hover:text-gold focus-visible:ring-2 focus-visible:ring-ring md:flex-row md:gap-3 md:px-3 md:text-base',
                    'data-[state=active]:frame data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-gloss-gold',
                  )}
                >
                  <PixelIcon name={icon} className="size-7 md:size-6" />
                  <span className="md:flex-1 md:text-left">{name}</span>
                  {count !== undefined && count > 0 && (
                    // Drawn from an attribute, so that the count is no part of the name of the tab.
                    <span
                      aria-hidden="true"
                      data-count={count}
                      className="absolute top-0 right-1 bg-secondary px-1 text-xs text-secondary-foreground after:content-[attr(data-count)] md:static"
                    />
                  )}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <div className="min-w-0 flex-1 overflow-y-auto px-3 py-4 md:px-6">
              {sections.map(({ name, content }) => (
                <Tabs.Content key={name} value={name} className="flex flex-col gap-4">
                  {content}
                  {problem && <Problem>{problem}</Problem>}
                </Tabs.Content>
              ))}
            </div>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
