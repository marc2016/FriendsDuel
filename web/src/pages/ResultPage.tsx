import type { ReactNode } from 'react'
import { outcomeFor } from '@/avatar/moods'
import { Problem } from '@/components/Problem'
import { Scoreboard } from '@/components/Scoreboard'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { LitPanel } from '@/components/LitPanel'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { ownTeamIn, viewerIn } from '@/lib/viewer'

type ResultPageProps = {
  room: RoomView
  onReturnToLobby: () => void
  settingsControls: SettingsControls
  accountField?: ReactNode
  problem?: string
}

export function ResultPage({
  room,
  onReturnToLobby,
  settingsControls,
  accountField,
  problem,
}: ResultPageProps) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)
  const viewerIsAdmin = viewerIn(room).admin
  const ownTeam = ownTeamIn(room)

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
        {accountField && <div className="self-end">{accountField}</div>}
        <LitPanel className="flex flex-col gap-4 p-4">
          <h1 className="text-center font-display text-5xl tracking-wide text-gold uppercase">
            {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
          </h1>
          <Scoreboard scores={match.scores} winner={match.winner} />
        </LitPanel>
        <TeamPodium
          team={ownTeam}
          size="compact"
          winner={ownTeam.id === match.winner}
          outcome={outcomeFor(match.winner, ownTeam.id)}
        />
        {problem && <Problem>{problem}</Problem>}
        {viewerIsAdmin && (
          <div className="mt-auto flex flex-col gap-3">
            <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
            <Button onClick={onReturnToLobby}>Zurück in die Lobby</Button>
          </div>
        )}
      </main>
    </Stage>
  )
}
