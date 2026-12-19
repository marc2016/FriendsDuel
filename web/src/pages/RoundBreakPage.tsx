import type { ReactNode } from 'react'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { AnnouncementCard, announcedIn } from '@/components/AnnouncementCard'
import { NextUp } from '@/components/NextUp'
import { PauseNotice } from '@/components/PauseNotice'
import { Problem } from '@/components/Problem'
import { RoundSkippedNotice } from '@/components/RoundSkippedNotice'
import { Scoreboard } from '@/components/Scoreboard'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { LitPanel } from '@/components/LitPanel'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { ownTeamIn, viewerIn } from '@/lib/viewer'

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

  return (
    <Stage>
      {/* From lg on the break takes two columns: scores and own team on the left, the next round
          and what to do on the right. */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4 lg:grid lg:min-h-0 lg:max-w-6xl lg:grid-flow-dense lg:grid-cols-2 lg:content-center lg:gap-x-10 lg:gap-y-5 lg:px-8 lg:pt-10 lg:text-lg">
        {accountField && (
          <div className="self-end lg:col-span-2 lg:justify-self-end">{accountField}</div>
        )}
        <LitPanel className="p-3 lg:col-start-1 lg:self-start">
          <Scoreboard scores={match.scores} />
        </LitPanel>
        <div className="contents lg:col-start-1 lg:row-span-4 lg:block lg:self-end">
          <TeamPodium team={ownTeamIn(room)} size={wide ? 'hero' : 'compact'} />
        </div>
        {match.roundSkipped && (
          <div className="contents lg:col-start-2 lg:block">
            <RoundSkippedNotice />
          </div>
        )}
        {announced ? (
          <div className="contents lg:col-start-2 lg:row-span-3 lg:block">
            <AnnouncementCard room={room} announced={announced} />
          </div>
        ) : (
          <section
            aria-label="Als Nächstes"
            className="flex flex-col gap-1 rounded-lg border bg-card p-4 text-card-foreground lg:col-start-2"
          >
            <NextUp room={room} />
          </section>
        )}
        {match.pause && (
          <div className="contents lg:col-start-2 lg:block">
            <PauseNotice pause={match.pause} teams={room.teams} />
          </div>
        )}
        {problem && !self.admin && (
          <div className="contents lg:col-start-2 lg:block">
            <Problem>{problem}</Problem>
          </div>
        )}
        <section
          aria-label="Eingabe"
          className="mt-auto flex flex-col gap-2 pb-2 lg:col-start-2 lg:mt-0"
        >
          {!match.pause &&
            (accepted ? (
              <p role="status" className="rounded-lg border bg-card px-4 py-2 text-center">
                Angenommen. Wir warten auf die anderen.
              </p>
            ) : (
              <Button onClick={onAccept}>Annehmen</Button>
            ))}
          {!match.pause && self.admin && (
            <Button variant="secondary" onClick={onStartNextRound}>
              {wheel ? 'Rad drehen' : 'Nächste Runde starten'}
            </Button>
          )}
        </section>
      </main>
      {self.admin && (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-6 lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-start lg:gap-x-10 lg:px-8">
          <AdminBar room={room} controls={interventions} problem={problem} />
          <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
        </div>
      )}
    </Stage>
  )
}
