import { ApplauseSign } from '@/components/ApplauseSign'
import { BuzzShockwave } from '@/components/BuzzShockwave'
import { Confetti } from '@/components/Confetti'
import { ScoreCorrectionNotice } from '@/components/ScoreCorrectionNotice'
import type { TeamView } from '@/generated/messages'

// Lies above every page, so that a page change does not cut a show moment short.
export function ShowMomentOverlays({ teams, large }: { teams: TeamView[]; large: boolean }) {
  return (
    <>
      <BuzzShockwave teams={teams} large={large} />
      <ApplauseSign large={large} />
      <Confetti large={large} />
      <ScoreCorrectionNotice teams={teams} large={large} />
    </>
  )
}
