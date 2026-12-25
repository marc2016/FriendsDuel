import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { FooterInvitation } from '@/components/FooterBar'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { ReportMenu } from '@/components/ReportProblem'
import { BreakScene } from '@/components/stage/BreakScene'
import type { PauseView, RoomView } from '@/generated/messages'
import { ownTeamIn, viewerIn } from '@/lib/viewer'

/** The break on the device of a player, with the bar of the room admin. */
export function OwnBreak({
  room,
  pause,
  serverClockOffset,
  interventions,
  settingsControls,
  problem,
}: {
  room: RoomView
  pause: PauseView
  serverClockOffset: number
  interventions: InterventionControls
  settingsControls: SettingsControls
  problem?: string
}) {
  const { admin } = viewerIn(room)
  return (
    <BreakScene
      room={room}
      pause={pause}
      serverClockOffset={serverClockOffset}
      ownTeam={ownTeamIn(room)}
      bar={
        <div className="footer-bar break-bar" data-admin={admin || undefined}>
          {admin ? (
            <AdminBar room={room} controls={interventions} problem={problem}>
              <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
            </AdminBar>
          ) : (
            <div className="md:hidden">
              <ReportMenu />
            </div>
          )}
          <div className="ml-auto hidden md:block">
            <FooterInvitation code={room.code} />
          </div>
        </div>
      }
    />
  )
}
