import { announcementSentence } from './announcements'
import { HostFigure } from './HostFigure'

// The show host stands beside the card of the next game on the main screen and announces it.
export function HostAnnouncement({ roundNumber, game }: { roundNumber: number; game: string }) {
  return (
    <div className="host-announcement">
      <p data-testid="host-announcement" className="host-announcement-bubble">
        {announcementSentence(roundNumber, game)}
      </p>
      <div className="host-announcement-figure">
        <HostFigure />
      </div>
    </div>
  )
}
