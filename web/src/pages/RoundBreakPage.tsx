import type { ReactNode } from 'react'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { FooterBar, FooterInvitation } from '@/components/FooterBar'
import { AnnouncementCard, announcedIn, readinessIn } from '@/components/AnnouncementCard'
import { NextUp } from '@/components/NextUp'
import { PauseNotice } from '@/components/PauseNotice'
import { ReportMenu } from '@/components/ReportProblem'
import { Problem } from '@/components/Problem'
import { RoundSkippedNotice } from '@/components/RoundSkippedNotice'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { OwnTeams } from '@/components/stage/OwnTeams'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { Standings } from '@/components/stage/Standings'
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
  /** Shows the points of both teams instead of the announcement, right after a game. */
  standings?: boolean
  onAccept: () => void
  onStartNextRound: () => void
  interventions: InterventionControls
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

export function RoundBreakPage({
  room,
  standings = false,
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
  const adminBar = self.admin && (
    <AdminBar room={room} controls={interventions} problem={wide ? problem : undefined}>
      <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
    </AdminBar>
  )
  const corner = wide ? (
    accountField
  ) : (
    <div className="flex items-center justify-end gap-2">
      {accountField}
      {adminBar || <ReportMenu />}
    </div>
  )

  const input = (
    <section
      aria-label="Eingabe"
      className="flex flex-wrap items-center gap-2 max-md:w-full md:gap-3"
    >
      {!match.pause &&
        (accepted ? (
          <p role="status" className="px-2 py-1">
            Angenommen. Wir warten auf die anderen.
          </p>
        ) : (
          <Button size="lg" className="max-md:flex-1" onClick={onAccept}>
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
    <Stage backdrop={<StudioBackdrop room={room} calm shot="game" standings={standings} />}>
      <main
        data-testid="own-studio"
        className="own-studio mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-7xl md:gap-2 md:px-8 md:py-4"
      >
        {match.roundSkipped && <RoundSkippedNotice />}
        {match.pause && <PauseNotice pause={match.pause} teams={room.teams} />}
        {problem && !(wide && self.admin) && <Problem>{problem}</Problem>}
        {standings ? (
          <Standings room={room} corner={corner} />
        ) : announced ? (
          <AnnouncementCard room={room} announced={announced} corner={corner} />
        ) : (
          <section
            aria-label="Als Nächstes"
            data-testid="studio-wall"
            data-stage-part="wall"
            className="studio-wall items-center justify-center gap-2 text-center"
          >
            <NextUp room={room} />
            {corner && <div className="programme-corner">{corner}</div>}
          </section>
        )}
        {!standings && (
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
        )}
      </main>
      <FooterBar
        start={
          <>
            {input}
            {wide && adminBar}
          </>
        }
        end={<FooterInvitation code={room.code} />}
      />
    </Stage>
  )
}
