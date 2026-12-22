import type { ReactNode } from 'react'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { FooterBar, FooterInvitation } from '@/components/FooterBar'
import { AnnouncementCard, announcedIn, readinessIn } from '@/components/AnnouncementCard'
import { NextUp } from '@/components/NextUp'
import { PauseNotice } from '@/components/PauseNotice'
import { Problem } from '@/components/Problem'
import { RoundSkippedNotice } from '@/components/RoundSkippedNotice'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { OwnTeams } from '@/components/stage/OwnTeams'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { viewerIn } from '@/lib/viewer'
import { announcementSentence } from '@/looks/host/announcements'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { nameOfRoundType } from '@/rounds/roundTypes'

type RoundBreakPageProps = {
  room: RoomView
  onAccept: () => void
  onStartNextRound: () => void
  interventions: InterventionControls
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

export function RoundBreakPage({
  room,
  onAccept,
  onStartNextRound,
  interventions,
  settingsControls,
  accountField,
  problem,
}: RoundBreakPageProps) {
  const match = room.match!
  const wheel = match.upcoming === null
  const announced = announcedIn(match)
  const self = viewerIn(room)
  const accepted = match.accepted.includes(self.nickname)
  const wide = useWideScreen()

  const input = (
    <section
      aria-label="Eingabe"
      className="flex flex-col gap-2 max-md:sticky max-md:bottom-(--footer-height) max-md:z-1 md:flex-row md:items-center md:gap-3"
    >
      {!match.pause &&
        (accepted ? (
          <p role="status" className="border bg-card px-4 py-2 text-center">
            Angenommen. Wir warten auf die anderen.
          </p>
        ) : (
          <Button size="lg" onClick={onAccept}>
            Annehmen
          </Button>
        ))}
      {!match.pause && self.admin && (
        <Button variant="secondary" onClick={onStartNextRound}>
          {wheel ? 'Rad drehen' : 'Nächste Runde starten'}
        </Button>
      )}
    </section>
  )

  return (
    <Stage backdrop={<StudioBackdrop room={room} calm shot="game" />}>
      <main
        data-testid="own-studio"
        className="own-studio mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-7xl md:px-8 md:py-4"
      >
        {match.roundSkipped && <RoundSkippedNotice />}
        {match.pause && <PauseNotice pause={match.pause} teams={room.teams} />}
        {problem && !self.admin && <Problem>{problem}</Problem>}
        {announced ? (
          <AnnouncementCard room={room} announced={announced} corner={accountField} />
        ) : (
          <section
            aria-label="Als Nächstes"
            data-testid="studio-wall"
            className="studio-wall items-center justify-center gap-2 text-center"
          >
            <NextUp room={room} />
            {accountField && <div className="programme-corner">{accountField}</div>}
          </section>
        )}
        {!wide && input}
        <OwnTeams
          room={room}
          finished={readinessIn(room)}
          host={
            <SpeakingHost
              testId="host-announcement"
              says={
                announced
                  ? announcementSentence(
                      announced.number,
                      nameOfRoundType(room.roundTypes, announced.roundType),
                    )
                  : 'Was kommt wohl als Nächstes?'
              }
            />
          }
        />
      </main>
      <FooterBar
        start={
          (wide || self.admin) && (
            <>
              {wide && input}
              {self.admin && (
                <AdminBar room={room} controls={interventions} problem={problem}>
                  <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
                </AdminBar>
              )}
            </>
          )
        }
        end={<FooterInvitation code={room.code} />}
      />
    </Stage>
  )
}
