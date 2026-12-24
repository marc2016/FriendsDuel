import { useLook } from '@/looks/lookContext'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import type { GreetingView, TeamView } from '@/generated/messages'
import { LOOKS } from '@/looks/looks'
import { arrivalsIn } from '@/looks/redCarpet/introTimeline'
import { greetingSentence } from './greetings'
import { NameBand, PlayerPanel } from './greetingParts'
import { HostFigure } from './HostFigure'
import { SofaGreeting } from './SofaGreeting'

export type GreetingSceneProps = {
  greeting: GreetingView
  teams: TeamView[]
  waving?: boolean
  viewerNickname?: string
  onWave?: () => void
}

/**
 * The show host greets one guest: on the sofa of the talk show corner in the look Pixel, and on a
 * stage of its own in the look Trickfilm, which has no studio yet (issue 234).
 */
export function GreetingScene(props: GreetingSceneProps) {
  return useLook() === 'pixel' ? <SofaGreeting {...props} /> : <StageGreeting {...props} />
}

function StageGreeting({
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
      <NameBand guest={guest} />
    </div>
  )
}
