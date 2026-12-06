import type { ReactNode } from 'react'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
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
import { ownTeamIn, viewerIn } from '@/lib/viewer'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

type RoundBreakPageProps = {
  room: RoomView
  onDeclareReady: () => void
  onStartNextRound: () => void
  interventions: InterventionControls
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

export function RoundBreakPage({
  room,
  onDeclareReady,
  onStartNextRound,
  interventions,
  settingsControls,
  accountField,
  problem,
}: RoundBreakPageProps) {
  const match = room.match!
  const upcoming = match.upcoming!
  const self = viewerIn(room)

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-4">
        {accountField && <div className="self-end">{accountField}</div>}
        <LitPanel className="p-3">
          <Scoreboard scores={match.scores} />
        </LitPanel>
        <TeamPodium team={ownTeamIn(room)} size="compact" />
        {match.roundSkipped && <RoundSkippedNotice />}
        <section
          aria-label="Als Nächstes"
          className="flex flex-col gap-1 rounded-lg border bg-card p-4 text-card-foreground"
        >
          <h2 className="text-sm text-muted-foreground">
            Als Nächstes: Runde {upcoming.number} von {upcoming.count}
          </h2>
          <p className="font-display text-3xl tracking-wide text-gold uppercase">
            {nameOfRoundType(room.roundTypes, upcoming.roundType)}
          </p>
          <p className="text-sm text-muted-foreground">
            {ROUND_TYPE_BLOCKS[upcoming.roundType]?.summary(upcoming.settings)}
          </p>
          <HowOftenItCounts multiplier={upcoming.multiplier} />
        </section>
        {match.ready.length > 0 && (
          <p className="wrap-anywhere">Bereit: {match.ready.join(', ')}</p>
        )}
        {match.pause && <PauseNotice pause={match.pause} teams={room.teams} />}
        {problem && !self.admin && <Problem>{problem}</Problem>}
        <section aria-label="Eingabe" className="mt-auto flex flex-col gap-2 pb-2">
          {!match.pause && !match.ready.includes(self.nickname) && (
            <Button onClick={onDeclareReady}>Bereit</Button>
          )}
          {!match.pause && self.admin && (
            <Button variant="secondary" onClick={onStartNextRound}>
              Nächste Runde starten
            </Button>
          )}
        </section>
      </main>
      {self.admin && (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-6">
          <AdminBar room={room} controls={interventions} problem={problem} />
          <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
        </div>
      )}
    </Stage>
  )
}
