import type { ReactNode } from 'react'
import { MenuButton, PhoneMenu } from '@/components/PhoneMenu'
import { PixelIcon } from '@/components/settings/PixelIcon'
import { Button } from '@/components/ui/button'
import { useReportProblem } from '@/connection/problemReports'

const NAME = 'Problem melden'

/** The entry of a phone's menu that opens the form for reporting a problem (issue 343). */
export function ReportMenuButton() {
  const report = useReportProblem()
  return report && <MenuButton onClick={report}>{NAME}</MenuButton>
}

/** The menu of a player who is not the room admin, with the account field where it has no other place. */
export function ReportMenu({ accountField }: { accountField?: ReactNode }) {
  const report = useReportProblem()
  return (
    (report || accountField) && (
      <PhoneMenu kind="player">
        {accountField}
        <ReportMenuButton />
      </PhoneMenu>
    )
  )
}

/** The same as a small flag, for the bar at the bottom of a large screen. */
export function ReportFlag() {
  const report = useReportProblem()
  return (
    report && (
      <Button
        variant="secondary"
        aria-label={NAME}
        title={NAME}
        onClick={(event) => {
          // With the focus back on it, the space bar of a game would press it again.
          if (event.detail > 0) event.currentTarget.blur()
          report()
        }}
        className="size-11 px-0"
      >
        <PixelIcon name="flag" className="size-6 text-gold" />
      </Button>
    )
  )
}
