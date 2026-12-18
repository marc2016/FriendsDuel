import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { WhoAmIEntry, WhoAmIPlayerView, WhoAmITurn, WhoAmIVote } from '@/generated/messages'
import type { Act } from '@/rounds/roundTypes'
import { questionText } from '@/rounds/whoAmI/entryText'
import { CaptionedHistory } from '@/rounds/whoAmI/History'
import { VOTE_NAMES, VOTES_IN_ORDER } from '@/rounds/whoAmI/votes'

type VoteProps = {
  turn: WhoAmITurn
  asking: WhoAmIPlayerView
  history?: WhoAmIEntry[]
  ownVote: WhoAmIVote | null
  canVote: boolean
  act: Act
  problem?: string
}

export function Vote({ turn, asking, history, ownVote, canVote, act, problem }: VoteProps) {
  return (
    <section aria-label="Abstimmung" className="flex flex-col gap-3">
      <p className="panel-lit rounded-lg px-[1em] py-[0.5em] text-center text-[1.25em] font-extrabold wrap-anywhere">
        {questionText(turn)}
      </p>
      {asking.term !== null && (
        <p className="font-semibold wrap-anywhere">
          Begriff von {asking.nickname}: {asking.term}
        </p>
      )}
      {history && (
        <CaptionedHistory label={`Frageverlauf von ${asking.nickname}`} entries={history} />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span aria-hidden className="text-[0.875em] text-muted-foreground">
          Abgestimmt:
        </span>
        <ul aria-label="Abgestimmt" className="flex flex-wrap gap-2">
          {turn.voted.map((nickname) => (
            <li key={nickname} className="panel-quiet rounded-lg px-[0.75em] py-[0.125em]">
              {nickname}
            </li>
          ))}
        </ul>
      </div>
      {ownVote && <p className="font-semibold">Deine Stimme: {VOTE_NAMES[ownVote]}</p>}
      {canVote && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {VOTES_IN_ORDER.map((vote, choice) => (
              <Button key={vote} size="lg" onClick={() => act('SUGGEST', { choice })}>
                {VOTE_NAMES[vote]}
              </Button>
            ))}
          </div>
          {problem && <Problem>{problem}</Problem>}
        </div>
      )}
    </section>
  )
}
