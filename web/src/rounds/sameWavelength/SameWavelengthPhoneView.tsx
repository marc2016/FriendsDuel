import { useEffect, useRef, useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { SameWavelengthView, WavelengthSide } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { pointerColour } from '@/looks/wavelengthPalette'
import { fieldSize } from '@/rounds/fieldSize'
import type { Act, PhoneViewProps } from '@/rounds/roundTypes'
import { Dial, DIAL_RATIO, DialEnds } from '@/rounds/sameWavelength/Dial'
import { PointerLegend } from '@/rounds/sameWavelength/PointerLegend'
import {
  TEAM_NAMES,
  TOO_FEW,
  captionOf,
  headlineOf,
  resultTextOf,
  sideTextOf,
} from '@/rounds/sameWavelength/texts'
import { usePointers, useRevealMoment } from '@/rounds/sameWavelength/wavelengthEffects'
import { FIRST, LAST, middleOf } from '@/rounds/sameWavelength/zones'

const SCALE = fieldSize(DIAL_RATIO, 19)
/** A longer word does not fit in half of a small phone in the large letters. */
const WIDE_WORD = 13
/** How often a sliding pointer tells the others where it is. */
export const SEND_EVERY_MILLIS = 150

export function SameWavelengthPhoneView({
  content,
  allowedActions,
  act,
  problem,
  teams = [],
}: PhoneViewProps) {
  const view = content as SameWavelengthView
  const me = teams.flatMap((team) => team.players).find((player) => player.self)?.nickname
  const pointers = usePointers(view)
  const revealed = useRevealMoment()
  const mayAct = allowedActions.includes('SUGGEST')
  const adjusting = view.role === 'GUESSER' && view.phase === 'ADJUSTING'
  const { own, point, lock } = useOwnPointer(view.turnNumber, act)

  const mine = pointers.find(({ player }) => player === me)
  const ownPosition = mine?.locked ? mine.position : (own ?? mine?.position ?? null)
  useStage3dDetail(adjusting && ownPosition !== null ? { pointer: ownPosition } : {})

  if (view.left === null || view.right === null) {
    return <p>{TOO_FEW}</p>
  }
  const canPoint = adjusting && mayAct
  const result = resultTextOf(view)
  const side = sideTextOf(view)
  const needle = adjusting ? ownPosition : middleOf(pointers.map(({ position }) => position))
  return (
    <div className="beside-the-field flex flex-col gap-2 text-center" style={SCALE}>
      <p className="text-sm text-muted-foreground">{captionOf(view)}</p>
      <p className="font-display text-xl leading-tight wrap-anywhere md:text-3xl">
        {view.role === 'GIVER' && view.phase === 'HINTING'
          ? 'Gib einen Hinweis!'
          : headlineOf(view)}
      </p>
      <div className="studio-field" style={SCALE}>
        <Dial
          left={view.left}
          right={view.right}
          needle={needle}
          dots={pointers
            .map(({ player, position }, index) => ({
              player,
              position,
              colour: pointerColour(index),
            }))
            .filter(({ player }) => !adjusting || player !== me)}
          target={view.target}
          opening={view.role === 'GIVER' ? undefined : revealed}
          onPoint={canPoint ? point : undefined}
          spot="dial"
        />
        <DialEnds
          left={view.left}
          right={view.right}
          className={cn(
            'md:text-3xl',
            longestWord(`${view.left} ${view.right}`) > WIDE_WORD ? 'text-base' : 'text-xl',
          )}
        />
      </div>
      {!result && (
        <PointerLegend
          pointers={pointers}
          hidden={adjusting ? me : undefined}
          // Its buttons have to stay in sight on a small phone; the dots on the dial are enough there.
          className={cn('text-base', view.role === 'OPPONENT' && 'max-md:hidden')}
        />
      )}
      {result ? (
        <div aria-live="polite" className="flex flex-col items-center gap-1">
          <p
            key={revealed ?? 'still'}
            className={cn(
              'panel-lit px-4 py-1 font-display text-2xl',
              revealed && 'motion-safe:animate-pop',
            )}
          >
            {result}
          </p>
          {side && <p className="font-semibold">{side}</p>}
        </div>
      ) : (
        <p className="text-muted-foreground">{instruction(view, mine?.locked ?? false)}</p>
      )}
      <InBar>
        {mayAct && view.role === 'GIVER' && view.phase === 'HINTING' && (
          <div className="w-full md:max-w-3xl">
            <AnswerField
              label="Dein Hinweis"
              placeholder="Was liegt genau dort?"
              maxLength={60}
              submitLabel="Hinweis geben"
              view={view}
              onSubmit={(text) => act('SUGGEST', { text })}
              problem={problem}
            />
          </div>
        )}
        {canPoint && (
          <div className="flex w-full flex-col items-center gap-3 md:w-[min(44rem,55vw)] md:flex-row">
            <input
              type="range"
              aria-label="Dein Zeiger"
              min={FIRST}
              max={LAST}
              value={ownPosition ?? LAST / 2}
              onChange={(event) => point(event.target.valueAsNumber)}
              className="wavelength-slider"
            />
            <Button
              size="lg"
              className="w-full md:w-auto"
              onClick={() => lock(ownPosition ?? LAST / 2)}
            >
              Hier einloggen
            </Button>
          </div>
        )}
        {mayAct && view.role === 'OPPONENT' && <SideButtons view={view} me={me} act={act} />}
        {problem && view.role !== 'GIVER' && <Problem>{problem}</Problem>}
      </InBar>
    </div>
  )
}

function SideButtons({ view, me, act }: { view: SameWavelengthView; me?: string; act: Act }) {
  const chosen = view.tips.find(({ player }) => player === me)?.side
  const sides: { side: WavelengthSide; text: string; label: string }[] = [
    { side: 'LEFT', text: 'left', label: '◀ Links' },
    { side: 'RIGHT', text: 'right', label: 'Rechts ▶' },
  ]
  return (
    <div
      role="group"
      aria-label="Wo liegt das Ziel?"
      className="grid w-full grid-cols-2 gap-3 md:w-[min(44rem,55vw)]"
    >
      {sides.map(({ side, text, label }) => (
        <Button
          key={side}
          size="lg"
          variant={chosen === side ? 'default' : 'secondary'}
          aria-pressed={chosen === side}
          className="h-auto min-h-14 whitespace-normal"
          onClick={() => act('SUGGEST', { text })}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}

function longestWord(text: string) {
  return Math.max(...text.split(' ').map((word) => word.length))
}

function instruction(view: SameWavelengthView, locked: boolean) {
  const { role, phase, team, tips } = view
  if (phase === 'HINTING') {
    return role === 'GIVER'
      ? 'Das Ziel siehst nur du. Verboten sind Zahlen und die Wörter an den Enden.'
      : role === 'GUESSER'
        ? 'Gleich stellst du den Zeiger ein.'
        : team === null
          ? 'Gleich geht es los.'
          : `Gleich stellt Team ${TEAM_NAMES[team]} die Zeiger ein.`
  }
  if (role === 'GUESSER') {
    return locked || phase === 'LAST_CALL'
      ? 'Eingeloggt. Gewertet wird die Mitte eurer Zeiger.'
      : 'Schieb den Zeiger. Gewertet wird die Mitte eurer Zeiger.'
  }
  if (role === 'OPPONENT') {
    if (phase === 'LAST_CALL') return 'Der Zeiger steht. Liegt das Ziel weiter links oder rechts?'
    return tips.length === 0
      ? 'Liegt das Ziel links oder rechts vom Zeiger?'
      : 'Du kannst deinen Tipp noch ändern.'
  }
  return role === 'GIVER' ? 'Jetzt nichts verraten!' : 'Gewertet wird die Mitte.'
}

/**
 * The own pointer moves at once on this device; the others hear of it a few times a second, and of
 * its last place in any case.
 */
function useOwnPointer(turn: number, act: Act) {
  const [own, setOwn] = useState<{ turn: number; position: number } | null>(null)
  const unsent = useRef<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const send = useRef(act)
  useEffect(() => {
    send.current = act
  }, [act])

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      timer.current = undefined
      unsent.current = null
    },
    [turn],
  )

  const flush = () => {
    timer.current = undefined
    if (unsent.current === null) return
    send.current('SUGGEST', { choice: unsent.current })
    unsent.current = null
    timer.current = setTimeout(flush, SEND_EVERY_MILLIS)
  }

  return {
    own: own?.turn === turn ? own.position : null,
    point: (position: number) => {
      if (own?.turn === turn && own.position === position) return
      setOwn({ turn, position })
      unsent.current = position
      if (timer.current === undefined) flush()
    },
    lock: (position: number) => {
      clearTimeout(timer.current)
      timer.current = undefined
      unsent.current = null
      send.current('SUGGEST', { text: 'lock', choice: position })
    },
  }
}
