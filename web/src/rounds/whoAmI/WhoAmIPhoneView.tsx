import type { WhoAmIView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CaptionedHistory } from '@/rounds/whoAmI/History'
import { OwnTurn } from '@/rounds/whoAmI/OwnTurn'
import { Reveal } from '@/rounds/whoAmI/Reveal'
import { Standings } from '@/rounds/whoAmI/Standings'
import { Vote } from '@/rounds/whoAmI/Vote'

export function WhoAmIPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as WhoAmIView
  const own = view.players.find((player) => player.nickname === view.you)
  const atTurn = view.players.find((player) => player.nickname === view.turn?.player)
  const othersHistory = atTurn && atTurn !== own ? view.histories[atTurn.nickname] : undefined
  return (
    <div className="flex flex-col gap-3">
      {view.turn && atTurn && (
        <>
          <h2 className="text-[1.25em] font-extrabold wrap-anywhere">
            {atTurn.nickname} ist am Zug
          </h2>
          {view.turn.phase === 'VOTING' ? (
            <Vote
              turn={view.turn}
              asking={atTurn}
              history={othersHistory}
              ownVote={view.ownVote}
              canVote={allowedActions.includes('SUGGEST')}
              act={act}
              problem={problem}
            />
          ) : (
            othersHistory && (
              <CaptionedHistory
                label={`Frageverlauf von ${atTurn.nickname}`}
                entries={othersHistory}
              />
            )
          )}
        </>
      )}
      {allowedActions.includes('ANSWER') && own && (
        <OwnTurn questionsLeft={own.questionsLeft} view={content} act={act} problem={problem} />
      )}
      {own && <CaptionedHistory label="Dein Frageverlauf" entries={view.histories[own.nickname]} />}
      {view.reveal && <Reveal reveal={view.reveal} />}
      <Standings players={view.players} />
    </div>
  )
}
