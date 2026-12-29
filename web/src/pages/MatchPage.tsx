import { useRef, useState, type ReactNode } from 'react'
import { AdminBar, type InterventionControls } from '@/components/AdminBar'
import { FooterBar, FooterInvitation } from '@/components/FooterBar'
import { AnswerField } from '@/components/AnswerField'
import { Buzzer } from '@/components/Buzzer'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { PauseNotice } from '@/components/PauseNotice'
import { ReportMenu } from '@/components/ReportProblem'
import { Problem } from '@/components/Problem'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundPhoneView } from '@/components/RoundPhoneView'
import { RoundStartBand } from '@/components/RoundStartBand'
import { Scoreboard } from '@/components/Scoreboard'
import { RoomSettingsMenu, type SettingsControls } from '@/components/settings/RoomSettingsMenu'
import { Stage } from '@/components/Stage'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { TaskPanelMain } from '@/components/TaskPanelMain'
import { LitPanel } from '@/components/LitPanel'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { useRoundStarted } from '@/connection/entrances'
import { ControlsSlot } from '@/components/InBar'
import { NO_CONNECTION } from '@/connection/socket'
import type { RoomView, RoundAction } from '@/generated/messages'
import { useFullGameArea } from '@/lib/fullGameArea'
import { spotlitIn, whoIsAtTurn } from '@/lib/atTurn'
import { isPassingMoment, paceText } from '@/lib/showPace'
import { cn } from '@/lib/utils'
import { ownTeamIn, viewerIn } from '@/lib/viewer'
import {
  DEFAULT_ANSWER_FIELD,
  nameOfRoundType,
  ROUND_TYPE_BLOCKS,
  type Act,
} from '@/rounds/roundTypes'
import { useWideScreen } from '@/lib/useWideScreen'
import { prepareToListen } from '@/speech/recorder'
import { useSpeechService } from '@/speech/spokenAnswers'
import { speaksAnswers } from '@/speech/voiceHabit'

// So much of the answer time is left over for writing down a recording.
const MILLIS_TO_UNDERSTAND = 3000
// The turn to answer has to follow a buzz this quickly to count as won by it.
const JUST_BUZZED_MILLIS = 3000

type MatchPageProps = {
  room: RoomView
  serverClockOffset: number
  onBuzz: () => void
  onAct: Act
  interventions: InterventionControls
  settingsControls: SettingsControls
  accountField?: ReactNode
  /** The same behind a small icon, for the wall of a large screen. */
  smallAccountField?: ReactNode
  problem?: string
}

export function MatchPage({
  room,
  serverClockOffset,
  onBuzz,
  onAct,
  interventions,
  settingsControls,
  accountField,
  smallAccountField,
  problem,
}: MatchPageProps) {
  const match = room.match!
  const round = match.round!
  const roundStarted = useRoundStarted()
  const wide = useWideScreen()
  // The wall fills the screen: the menu of the admin stands in its corner, the bar is for playing.
  const full = useFullGameArea()
  const ownTeam = ownTeamIn(room)
  const viewerIsAdmin = viewerIn(room).admin
  const mayAnswer = round.allowedActions.includes('ANSWER')
  const [controlsSlot, setControlsSlot] = useState<HTMLElement | null>(null)
  const [sender, setSender] = useState<Sender>()
  const placeOfProblem = placeOf(sender, problem, round.allowedActions, viewerIsAdmin)
  const problemAt = (place: Place) => (placeOfProblem === place ? problem : undefined)
  const platformProblem =
    problemAt('platform') ?? (wide && !full ? undefined : problemAt('controls'))
  const actInRoundView: Act = (action, input) => {
    // A figure sends twenty steps a second; the page needs to render anew only for a new sender.
    setSender((now) =>
      typeof now === 'object' && now.roundView === action && !now.inBar
        ? now
        : { roundView: action },
    )
    onAct(action, input)
  }
  const actInBar: Act = (action, input) => {
    setSender({ roundView: action, inBar: true })
    onAct(action, input)
  }
  const sentFromBar = typeof sender === 'object' && sender.inBar === true
  const buzzedAt = useRef(-Infinity)
  const buzz = () => {
    buzzedAt.current = performance.now()
    if (speechService && speaksAnswers()) prepareToListen()
    setSender('buzzer')
    onBuzz()
  }
  const answer = (text: string) => {
    setSender('answerField')
    onAct('ANSWER', { text })
  }
  const controlsSending = <T extends Controls>(controls: T) =>
    reportingSends(controls, () => setSender('controls'))
  const answerField = ROUND_TYPE_BLOCKS[round.roundType]?.answerField ?? DEFAULT_ANSWER_FIELD
  const speechService = useSpeechService(
    round.number,
    ROUND_TYPE_BLOCKS[round.roundType]?.spokenAnswers ?? false,
  )
  const voice = speechService
    ? {
        service: speechService,
        atOnce: () => performance.now() - buzzedAt.current < JUST_BUZZED_MILLIS,
        turn: `${round.number} ${round.deadline}`,
        longestMillis: () =>
          round.deadline === null
            ? Infinity
            : Math.max(
                1000,
                round.deadline - (Date.now() + serverClockOffset) - MILLIS_TO_UNDERSTAND,
              ),
      }
    : undefined
  const taskPanel = ROUND_TYPE_BLOCKS[round.roundType]?.taskPanel
  const ownBuzzer = ROUND_TYPE_BLOCKS[round.roundType]?.ownBuzzer ?? false
  const atTurn = match.pause ? null : whoIsAtTurn(room)
  // While the standings are shown, there is no time left to show.
  const timer = round.timeLimitStart !== null &&
    round.deadline !== null &&
    !match.pause?.standings && (
      <RemainingTime
        timeLimitStart={round.timeLimitStart}
        deadline={round.deadline}
        serverClockOffset={serverClockOffset}
        pausedAt={match.pause?.since}
        strip={taskPanel !== undefined}
      />
    )

  const pace = paceText(match)
  const pauseNotice = match.pause && !isPassingMoment(match.pause) && (
    <PauseNotice
      pause={match.pause}
      teams={room.teams}
      onMoveOn={viewerIsAdmin ? interventions.onResume : undefined}
    />
  )
  const mayBuzz = round.allowedActions.includes('BUZZ') && !ownBuzzer
  const taskBuzzer = taskPanel && mayBuzz && (
    <section aria-label="Eingabe" className={wide ? 'studio-bar-buzzer' : 'studio-buzzer'}>
      <Buzzer team={ownTeam.id} onBuzz={buzz} />
    </section>
  )
  const taskField = taskPanel && mayAnswer && !taskPanel.ownAnswerField?.(round.content) && (
    <section
      aria-label="Eingabe"
      className={wide ? 'studio-bar-input' : undefined}
      data-beside-buttons={viewerIsAdmin || undefined}
    >
      <AnswerField
        {...answerField}
        view={round}
        onSubmit={answer}
        problem={problemAt('answerField')}
        unit={taskPanel.unit?.(round.content)}
        voice={voice}
        large
      />
    </section>
  )
  const ownControls = taskPanel?.camera === 'close' && (
    <section
      ref={setControlsSlot}
      aria-label="Steuerung"
      className={wide ? 'studio-bar-controls' : 'studio-controls'}
      data-beside-buttons={viewerIsAdmin || undefined}
    />
  )
  const readingHint = match.pause?.reading && (
    <p role="status" className={cn('reading-hint', wide && 'studio-bar-input')}>
      Gleich kannst du antworten
    </p>
  )
  const taskInput = (readingHint || taskBuzzer || taskField || ownControls) && (
    <>
      {readingHint}
      {taskBuzzer || taskField}
      {ownControls}
    </>
  )
  const Choices = wide ? taskPanel?.Choices : undefined
  const choices = Choices && (
    <Choices
      content={round.content}
      allowedActions={round.allowedActions}
      act={actInBar}
      problem={sentFromBar ? problemAt('roundView') : undefined}
    />
  )
  const settingsControlsSending = ({ aiKeys, playing, ...controls }: SettingsControls) => {
    const { onSave, onUse, onRemove } = aiKeys
    return {
      ...controlsSending(controls),
      playing,
      aiKeys: { ...aiKeys, ...controlsSending({ onSave, onUse, onRemove }) },
    }
  }
  // Beside a task panel a phone has it in the menu, for want of room, and a large screen as an icon
  // on the wall.
  const accountInMenu = taskPanel ? accountField : undefined
  const adminBar = viewerIsAdmin && (
    <AdminBar
      room={room}
      controls={controlsSending(interventions)}
      problem={wide && !full ? problemAt('controls') : undefined}
      compact={full}
      accountField={accountInMenu}
    >
      <RoomSettingsMenu
        room={room}
        controls={settingsControlsSending(settingsControls)}
        problem={problemAt('controls')}
      />
    </AdminBar>
  )
  const footer = (
    <FooterBar
      start={
        wide && (taskInput || choices || (adminBar && !full)) ? (
          <>
            {taskInput}
            {choices}
            {!full && adminBar}
          </>
        ) : undefined
      }
      end={!full && <FooterInvitation code={room.code} />}
    />
  )

  if (taskPanel) {
    return (
      <Stage backdrop={<StudioBackdrop room={room} calm serverClockOffset={serverClockOffset} />}>
        <TaskPanelMain
          room={room}
          taskPanel={taskPanel}
          pauseNotice={pauseNotice}
          problem={platformProblem}
          timer={timer}
          atTurn={atTurn}
          pace={pace}
          input={!wide && taskInput}
          corner={
            wide && !full
              ? smallAccountField
              : adminBar || <ReportMenu accountField={accountInMenu} />
          }
        >
          <ControlsSlot value={controlsSlot}>
            <RoundPhoneView
              round={round}
              act={actInRoundView}
              problem={sentFromBar ? undefined : problemAt('roundView')}
              serverClockOffset={serverClockOffset}
              teams={room.teams}
            />
          </ControlsSlot>
        </TaskPanelMain>
        {footer}
      </Stage>
    )
  }

  return (
    <Stage still>
      {/* From md on, every screen but a phone: the game on the left, score, turn, input and own team on the
          right, so that a whole round fits without scrolling (#98). The own team stands at the
          bottom of the window in every game, whatever is above it (issue 208). */}
      <main className="mx-auto flex min-h-[calc(100dvh-var(--footer-height,0px))] w-full max-w-md flex-col gap-4 px-4 py-4 md:grid md:max-w-7xl md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:grid-rows-[auto_auto_auto_auto_1fr] md:gap-x-12 md:gap-y-3 md:px-8 md:py-4">
        <LitPanel className="match-scores p-3 md:col-start-2 md:row-start-1">
          <Scoreboard scores={match.scores} />
        </LitPanel>
        <p className="match-round-line flex items-center justify-between text-sm text-muted-foreground md:col-start-1 md:row-start-1">
          <span
            className={cn('flex flex-col leading-tight', roundStarted && 'motion-safe:animate-pop')}
          >
            <span className="font-display text-2xl tracking-wide text-gold uppercase md:text-3xl">
              {nameOfRoundType(room.roundTypes, round.roundType)}
            </span>
            <span className="font-display text-sm tracking-wide uppercase">
              Runde {round.number} von {round.count}
            </span>
          </span>
          <HowOftenItCounts multiplier={round.multiplier} />
          <span className="flex items-center gap-2">
            {accountField}
            {!wide && (adminBar || <ReportMenu />)}
          </span>
        </p>
        {pauseNotice && (
          <div className="match-pause md:col-start-1 md:row-start-2">{pauseNotice}</div>
        )}
        <section
          aria-label="Runde"
          className={cn(
            'match-round flex flex-1 flex-col justify-center md:col-start-1 md:row-end-6 md:justify-start',
            pauseNotice ? 'md:row-start-3' : 'md:row-start-2',
          )}
        >
          <RoundPhoneView
            round={round}
            act={actInRoundView}
            problem={problemAt('roundView')}
            serverClockOffset={serverClockOffset}
          />
        </section>
        {(pace || atTurn || timer) && (
          <div className="match-turn flex flex-col gap-2 rounded-lg border bg-card px-4 py-2 md:col-start-2 md:row-start-2">
            {(pace ?? atTurn) && <p className="wrap-anywhere">{pace ?? atTurn}</p>}
            {timer}
          </div>
        )}
        {platformProblem && (
          <div className="match-problem md:col-start-2 md:row-start-4">
            <Problem>{platformProblem}</Problem>
          </div>
        )}
        <div className="match-team relative md:sticky md:bottom-[calc(var(--footer-height,0px)+1rem)] md:col-start-2 md:row-start-5 md:self-end">
          <RoundStartBand />
          <TeamPodium team={ownTeam} size={wide ? 'match' : 'compact'} spotlit={spotlitIn(room)} />
        </div>
        <section
          aria-label="Eingabe"
          className="match-input mt-auto flex justify-center pb-2 md:col-start-2 md:row-start-3 md:mt-0"
        >
          {readingHint}
          {mayBuzz && <Buzzer team={ownTeam.id} onBuzz={buzz} />}
          {mayAnswer && (
            <AnswerField
              {...answerField}
              view={round}
              onSubmit={answer}
              problem={problemAt('answerField')}
              voice={voice}
            />
          )}
        </section>
      </main>
      {footer}
    </Stage>
  )
}

type Sender = { roundView: RoundAction; inBar?: boolean } | 'buzzer' | 'answerField' | 'controls'
type Place = 'roundView' | 'answerField' | 'controls' | 'platform'
type Controls = Record<string, (...args: never[]) => void>

// A rejection answers this device's last send, so it appears where that send came from. A failed
// send or a rejection of unknown origin falls back to the platform's own places.
function placeOf(
  sender: Sender | undefined,
  problem: string | undefined,
  allowedActions: RoundAction[],
  viewerIsAdmin: boolean,
): Place {
  const fallback = viewerIsAdmin ? 'controls' : 'platform'
  if (typeof sender === 'object') {
    // Once its action is gone, the phone view no longer shows the control that sent it.
    const stillOffered = allowedActions.includes(sender.roundView)
    return stillOffered && problem !== NO_CONNECTION ? 'roundView' : fallback
  }
  if (sender === 'buzzer') return 'platform'
  if (sender === 'controls') return 'controls'
  if (allowedActions.includes('ANSWER')) return 'answerField'
  return fallback
}

function reportingSends<T extends Controls>(controls: T, onSend: () => void): T {
  return Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [
      name,
      (...args: never[]) => {
        onSend()
        control(...args)
      },
    ]),
  ) as T
}
