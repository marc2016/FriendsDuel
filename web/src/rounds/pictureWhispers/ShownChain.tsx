import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import type { PictureWhispersChain, PictureWhispersView } from '@/generated/messages'
import { OnTheWall } from '@/rounds/OnTheWall'
import { ChainList } from '@/rounds/pictureWhispers/ChainList'
import { ChainOnTheWall } from '@/rounds/pictureWhispers/ChainOnTheWall'
import { headline } from '@/rounds/pictureWhispers/chainTexts'
import { WaitingForOthers } from '@/rounds/pictureWhispers/WaitingForOthers'

type ShownChainProps = {
  view: PictureWhispersView
  chain: PictureWhispersChain
  onVote?: (number: number) => void
  problem?: string
}

/** The chain on show on the own device. */
export function ShownChain({ view, chain, onVote, problem }: ShownChainProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-center text-xl leading-tight font-bold text-gold md:text-2xl">
        {headline(view)}
      </h2>
      <OnTheWall rest={3}>
        {(size) =>
          size === 'large' ? (
            <ChainOnTheWall chain={chain} onVote={onVote} />
          ) : (
            <ChainList chain={chain} growing={view.phase === 'SHOWING'} onVote={onVote} />
          )
        }
      </OnTheWall>
      <InBar>
        {view.phase === 'VOTING' && !onVote && <WaitingForOthers />}
        {problem && <Problem>{problem}</Problem>}
      </InBar>
    </div>
  )
}
