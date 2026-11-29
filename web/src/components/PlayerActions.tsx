import { Button } from '@/components/ui/button'
import type { PlayerView, Team, TeamView } from '@/generated/messages'

export type PlayerControls = {
  onRemovePlayer: (nickname: string) => void
  onMovePlayer: (nickname: string, team: Team) => void
}

type PlayerActionsProps = {
  player: PlayerView
  otherTeam: TeamView
  controls: PlayerControls
  movable: boolean
}

export function PlayerActions({ player, otherTeam, controls, movable }: PlayerActionsProps) {
  return (
    <>
      {movable && (
        <Button
          variant="outline"
          size="sm"
          aria-label={`${player.nickname} nach ${otherTeam.name} verschieben`}
          onClick={() => controls.onMovePlayer(player.nickname, otherTeam.id)}
        >
          Nach {otherTeam.name}
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        aria-label={`${player.nickname} entfernen`}
        onClick={() => controls.onRemovePlayer(player.nickname)}
      >
        Entfernen
      </Button>
    </>
  )
}
