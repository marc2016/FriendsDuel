import { useLook } from '@/looks/lookContext'
import { Button } from '@/components/ui/button'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import type { GreetingView, TeamView } from '@/generated/messages'
import { LOOKS } from '@/looks/looks'
import { arrivalsIn } from '@/looks/redCarpet/introTimeline'
import { greetingSentence } from './greetings'
import { HostFigure } from './HostFigure'

type GreetingSceneProps = {
  greeting: GreetingView
  teams: TeamView[]
  waving?: boolean
  viewerNickname?: string
  onWave?: () => void
}

// The show host greets one guest on the stage of the TV studio.
export function GreetingScene({
  greeting,
  teams,
  waving = false,
  viewerNickname,
  onWave,
}: GreetingSceneProps) {
  const { Backdrop } = LOOKS[useLook()]
  const guest = arrivalsIn(teams).find(({ nickname }) => nickname === greeting.nickname)
  if (!guest) {
    return null
  }
  return (
    <div data-testid="greeting-scene" className="greeting-scene">
      <Backdrop />
      {viewerNickname !== undefined && (
        <PlayerPanel greeted={guest.nickname} viewerNickname={viewerNickname} onWave={onWave} />
      )}
      <p data-testid="speech-bubble" className="greeting-bubble">
        {greetingSentence(greeting.sentence, guest.nickname, guest.teamName)}
      </p>
      <div className="greeting-stage">
        <div className="greeting-guest">
          <AvatarFigure
            avatar={guest.avatar}
            team={guest.team}
            name={guest.nickname}
            mood={waving ? 'happy' : 'idle'}
          />
        </div>
        <div className="greeting-host">
          <HostFigure />
        </div>
      </div>
      <p data-testid="name-band" data-team={guest.team} className="greeting-name-band">
        <span className="greeting-name-band-label">Neu im Studio</span>
        <span className="greeting-name-band-guest">
          <span>{guest.nickname}</span>
          <span aria-hidden> · </span>
          <span>{`Team ${guest.teamName}`}</span>
        </span>
      </p>
    </div>
  )
}

// Only the greeted player may wave; everyone else learns who is on the stage right now.
function PlayerPanel({
  greeted,
  viewerNickname,
  onWave,
}: {
  greeted: string
  viewerNickname: string
  onWave?: () => void
}) {
  if (viewerNickname !== greeted) {
    return <p className="greeting-turn panel">{`Gerade begrüßt: ${greeted}`}</p>
  }
  return (
    <div className="greeting-turn panel">
      <p className="greeting-turn-title">Du bist dran</p>
      <p>Der Moderator begrüßt dich gerade auf der Bühne.</p>
      <Button size="lg" onClick={onWave}>
        Winken
      </Button>
    </div>
  )
}
