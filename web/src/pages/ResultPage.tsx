import type { ReactNode } from 'react'
import { ChangeGame } from '@/components/ChangeGame'
import { FooterBar, FooterInvitation } from '@/components/FooterBar'
import { ReportMenu, ReportMenuButton } from '@/components/ReportProblem'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { PhoneMenu } from '@/components/PhoneMenu'
import { Problem } from '@/components/Problem'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Ceremony } from '@/components/stage/Ceremony'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { viewerIn } from '@/lib/viewer'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'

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
  const viewerIsAdmin = viewerIn(room).admin
  const wide = useWideScreen()
  const settings = viewerIsAdmin && (
    <RoomSettingsMenu room={room} controls={settingsControls} problem={problem} />
  )
  const corner = wide ? (
    accountField
  ) : (
    <div className="flex items-center justify-end gap-2 sideways:fixed sideways:top-3 sideways:right-3 sideways:z-20">
      {accountField}
      {settings ? (
        <PhoneMenu kind="admin">
          {settings}
          <LeaveRoomButton />
          <ReportMenuButton />
        </PhoneMenu>
      ) : (
        <ReportMenu />
      )}
    </div>
  )
  return (
    <Stage backdrop={<StudioBackdrop room={room} calm shot="game" />}>
      <main
        data-testid="own-studio"
        className="own-studio mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-7xl md:px-8 md:py-4"
      >
        {problem && <Problem>{problem}</Problem>}
        <Ceremony room={room} corner={corner} />
      </main>
      <FooterBar
        start={
          viewerIsAdmin && (
            <>
              <Button className="max-md:flex-1" onClick={onReturnToLobby}>
                Zurück in die Lobby
              </Button>
              <ChangeGame room={room} className="max-md:flex-1" />
              {wide && settings}
            </>
          )
        }
        end={<FooterInvitation code={room.code} />}
      />
    </Stage>
  )
}
