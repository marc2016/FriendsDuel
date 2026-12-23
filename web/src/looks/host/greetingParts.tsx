import { Button } from '@/components/ui/button'
import type { Arrival } from '@/looks/redCarpet/introTimeline'

/** Names the greeted guest and their team, like the lower third of a TV show. */
export function NameBand({ guest }: { guest: Arrival }) {
  return (
    <p data-testid="name-band" data-team={guest.team} className="greeting-name-band">
      <span className="greeting-name-band-label">Neu im Studio</span>
      <span className="greeting-name-band-guest">
        <span>{guest.nickname}</span>
        <span aria-hidden> · </span>
        <span>{`Team ${guest.teamName}`}</span>
      </span>
    </p>
  )
}

/** Only the greeted player may wave; everyone else learns who is being greeted right now. */
export function PlayerPanel({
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
      <p>Der Moderator begrüßt dich gerade.</p>
      <Button size="lg" onClick={onWave}>
        Winken
      </Button>
    </div>
  )
}
