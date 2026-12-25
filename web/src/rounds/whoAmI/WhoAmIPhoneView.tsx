import type { WhoAmIView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { roomAboveHeads, useFiguresShown } from '@/lib/roomAboveHeads'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CaptionedHistory } from '@/rounds/whoAmI/History'
import { Reveal } from '@/rounds/whoAmI/Reveal'
import { isCrowd, Standings } from '@/rounds/whoAmI/Standings'
import { Vote } from '@/rounds/whoAmI/Vote'
import { WhoAmIControls } from '@/rounds/whoAmI/WhoAmIControls'

export function WhoAmIPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as WhoAmIView
  const wide = useWideScreen()
  const figuresShown = useFiguresShown()
  if (view.reveal) {
    return <Reveal reveal={view.reveal} />
  }
  const termsAboveHeads = figuresShown && roomAboveHeads(view.players)
  const own = view.players.find((player) => player.nickname === view.you)
  const atTurn = view.players.find((player) => player.nickname === view.turn?.player)
  const othersHistory = atTurn && atTurn !== own ? view.histories[atTurn.nickname] : undefined
  const controls = !wide && (
    <WhoAmIControls content={content} allowedActions={allowedActions} act={act} problem={problem} />
  )
  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-6xl flex-col gap-3',
        !termsAboveHeads &&
          !isCrowd(view.players) &&
          'md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-x-8',
      )}
    >
      <div className="flex flex-col gap-3">
        {view.turn && atTurn && (
          <h2 className="text-center text-2xl leading-tight font-bold wrap-anywhere md:text-4xl">
            {atTurn.nickname} ist am Zug
          </h2>
        )}
        {view.turn?.phase === 'VOTING' && atTurn ? (
          <Vote turn={view.turn} asking={atTurn} ownVote={view.ownVote}>
            {controls}
          </Vote>
        ) : (
          <>
            {allowedActions.includes('ANSWER') && own && (
              <p className="text-center text-lg font-semibold">
                {own.questionsLeft === 0
                  ? 'Letzter Tipp: Schreib deinen Tipp in das Feld.'
                  : `noch ${own.questionsLeft} Fragen`}
              </p>
            )}
            {controls}
          </>
        )}
        {atTurn && othersHistory && (
          <CaptionedHistory label={`Frageverlauf von ${atTurn.nickname}`} entries={othersHistory} />
        )}
        {own && (
          <CaptionedHistory label="Dein Frageverlauf" entries={view.histories[own.nickname]} />
        )}
      </div>
      {!termsAboveHeads && <Standings players={view.players} />}
    </div>
  )
}
