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
import { useWideScreen } from '@/lib/useWideScreen'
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
  const wide = useWideScreen()

  return (
    <Stage>
      {/* From md on the winner and the scores stand beside the own team, the actions below them. */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6 md:grid md:max-w-6xl md:grid-cols-2 md:content-center md:gap-x-10 md:gap-y-6 md:px-8 md:text-lg">
        {accountField && (
          <div className="self-end md:col-span-2 md:justify-self-end">{accountField}</div>
        )}
        <LitPanel className="flex flex-col gap-4 p-4 md:self-end">
          <h1 className="text-center font-display text-5xl tracking-wide text-gold uppercase">
            {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
          </h1>
          <Scoreboard scores={match.scores} winner={match.winner} />
        </LitPanel>
        <TeamPodium
          team={ownTeam}
          size={wide ? 'hero' : 'compact'}
          winner={ownTeam.id === match.winner}
          outcome={outcomeFor(match.winner, ownTeam.id)}
        />
        {problem && (
          <div className="contents md:col-span-2 md:block">
            <Problem>{problem}</Problem>
          </div>
        )}
        {viewerIsAdmin && (
          <div className="mt-auto flex flex-col gap-3 md:col-start-2 md:mt-0">
            <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
            <Button onClick={onReturnToLobby}>Zurück in die Lobby</Button>
          </div>
        )}
      </main>
    </Stage>
  )
}
