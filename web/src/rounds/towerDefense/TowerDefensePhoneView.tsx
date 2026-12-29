import { useState, type CSSProperties } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type {
  TowerDefenseBuildingKind,
  TowerDefenseField,
  TowerDefenseView,
} from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { fieldSize } from '@/rounds/fieldSize'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Breakthroughs } from '@/rounds/towerDefense/Breakthroughs'
import { FieldGrid } from '@/rounds/towerDefense/FieldGrid'
import { BarrierIcon, CannonIcon, MonsterIcon } from '@/rounds/towerDefense/MonsterIcon'
import { previewOf } from '@/rounds/towerDefense/paths'
import { coloursOf, resultText } from '@/rounds/towerDefense/teams'
import { useLatestBreakthrough } from '@/rounds/towerDefense/towerDefenseEffects'
import { useWideFields } from '@/rounds/towerDefense/wideFields'

const KIND_NAMES: Record<TowerDefenseBuildingKind, string> = {
  CANNON: 'Kanone',
  BARRIER: 'Barriere',
}

type Plan = { kind: TowerDefenseBuildingKind; place: number | null }

export function TowerDefensePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as TowerDefenseView
  const [plan, setPlan] = useState<Plan | null>(null)
  const me = view.players.find((player) => player.nickname === view.me)
  const own = view.fields.find((field) => field.id === me?.field)
  const opponent = view.fields.find((field) => field.id === me?.opponentField)
  const colours = coloursOf(view)
  const canMove = allowedActions.includes('SUGGEST') && view.phase === 'playing'
  const ownFlash = useLatestBreakthrough(own?.id)
  const opponentFlash = useLatestBreakthrough(opponent?.id)
  const { place: fieldsPlace, wide, fields: wideFields } = useWideFields(own?.width ?? 1)

  const price = (kind: TowerDefenseBuildingKind) =>
    kind === 'CANNON' ? view.rules.cannon : view.rules.barrier
  const blocked = new Set(own?.buildings.map((building) => building.place))
  const occupied = new Set(own?.monsters.map((monster) => monster.place))
  const preview =
    own && plan && plan.place !== null
      ? previewOf(
          own.width,
          blocked,
          own.monsters.map((monster) => monster.place),
          plan.place,
        )
      : null
  const placeFree = plan?.place != null && !blocked.has(plan.place) && !occupied.has(plan.place)
  useStage3dDetail({
    own: own?.id ?? null,
    plan: plan && { ...plan, way: preview?.way ?? null },
    ...planLine(plan, preview, placeFree, price),
  })

  if (!me || !own) {
    return <Watching view={view} />
  }

  const opponentFull =
    opponent !== undefined &&
    opponent.monsters.length + opponent.waiting >= (opponent.player === null ? 60 : 30)
  const canSend =
    canMove && opponent !== undefined && !opponentFull && own.coins >= view.rules.monster
  const mine = opponent?.monsters.filter((monster) => monster.sender === me.nickname).length ?? 0
  const others = view.fields.filter((field) => field.id !== own.id && field.id !== opponent?.id)

  return (
    <div className="flex flex-col gap-3 sideways:gap-1">
      <Breakthroughs
        view={view}
        className="text-[1.6em] sideways:text-[1.2em] sideways:leading-none"
      />
      <div
        ref={fieldsPlace}
        className={cn(
          'studio-field flex flex-col-reverse items-center gap-2 sideways:flex-row sideways:justify-center md:flex-row md:items-start',
          wide && 'field-wide justify-center md:items-center',
        )}
        style={
          {
            ...fieldSize((own.width * 1.5) / own.rows, others.length > 0 ? 13 : 5),
            '--own-ratio': own.width / own.rows,
          } as CSSProperties
        }
      >
        <div
          className={cn(
            'w-full min-w-0 max-w-[calc((100dvh-29rem)*var(--own-ratio))] rounded-md p-1 sideways:max-w-[calc((var(--field-room)-4.5rem)*var(--own-ratio))] md:w-auto md:max-w-none md:flex-[2]',
            wideFields && 'md:flex-none',
            TEAM_COLOURS[own.team].glass,
          )}
          style={wideFields?.own}
        >
          <FieldGrid
            field={own}
            colours={colours}
            monsterHealth={view.rules.monsterHealth}
            size="large"
            onStage
            spread={wideFields?.spread}
            className={cn(wideFields && 'h-full')}
            flash={ownFlash}
            preview={
              plan && plan.place !== null && preview
                ? { place: plan.place, kind: plan.kind, way: preview.way }
                : undefined
            }
            onPick={canMove && plan ? (place) => setPlan({ kind: plan.kind, place }) : undefined}
          />
        </div>
        <div
          className={cn(
            'grid w-full min-w-0 grid-cols-2 items-center gap-2 sideways:w-32 sideways:shrink-0 sideways:grid-cols-1 md:flex md:w-auto md:flex-1 md:flex-col md:items-stretch',
            wideFields && 'md:flex-none',
          )}
          style={wideFields && { width: wideFields.side }}
        >
          <div data-stage-spot="coins" className="panel-lit rounded-md p-2 text-center">
            <p className="text-[0.8em] tracking-widest text-muted-foreground uppercase">
              {own.player === null ? 'Teamkasse' : 'Münzen'}
            </p>
            <p className="show-number text-[2em] leading-none" data-testid="coins">
              {own.coins}
            </p>
            <p className="text-[0.8em]">+{own.income} je Sek.</p>
          </div>
          {opponent ? (
            <div className="flex flex-row-reverse items-center justify-end gap-2 md:flex-col md:items-stretch md:gap-1">
              <p
                data-stage-spot={`name-${opponent.id}`}
                className="text-center text-[0.8em] tracking-widest uppercase max-md:sr-only"
              >
                Bei {opponent.owner}
              </p>
              <div
                className={cn(
                  'w-20 shrink-0 rounded-md p-0.5 md:w-auto',
                  TEAM_COLOURS[opponent.team].glass,
                )}
              >
                <FieldGrid
                  field={opponent}
                  colours={colours}
                  monsterHealth={view.rules.monsterHealth}
                  size="small"
                  onStage
                  spread={wideFields?.spread}
                  flash={opponentFlash}
                />
              </div>
              <p className="text-center text-[0.8em] text-muted-foreground">
                {mine === 1 ? '1 deiner Monster' : `${mine} deiner Monster`}
              </p>
            </div>
          ) : (
            <p className="text-center text-[0.8em] text-muted-foreground">Kein Gegnerfeld</p>
          )}
        </div>
      </div>
      {view.phase === 'finalWhistle' ? (
        <p role="status" className="panel-lit rounded-md p-3 text-center font-display text-[1.6em]">
          {resultText(view)}
        </p>
      ) : (
        <>
          <PlanLine plan={plan} preview={preview} placeFree={placeFree} price={price} />
          <InBar>
            <div className="grid w-full grid-cols-3 gap-2 md:flex md:w-auto">
              {(['CANNON', 'BARRIER'] as const).map((kind) => (
                <Button
                  key={kind}
                  variant={plan?.kind === kind ? 'default' : 'secondary'}
                  aria-pressed={plan?.kind === kind}
                  disabled={!canMove || own.coins < price(kind)}
                  className="flex h-auto flex-col gap-1 py-2 md:h-12 md:flex-row md:px-3 md:py-1"
                  onClick={() =>
                    setPlan(plan?.kind === kind ? null : { kind, place: plan?.place ?? null })
                  }
                >
                  {kind === 'CANNON' ? (
                    <CannonIcon team={own.team} className="size-8" />
                  ) : (
                    <BarrierIcon className="size-8" />
                  )}
                  <span>{KIND_NAMES[kind]}</span>
                  <span className="text-[0.85em]">{price(kind)}</span>
                </Button>
              ))}
              <Button
                variant="secondary"
                disabled={!canSend}
                className="data-[planning]:md:hidden flex h-auto flex-col gap-1 py-2 md:h-12 md:flex-row md:px-3 md:py-1"
                data-planning={plan ? '' : undefined}
                onClick={() => act('SUGGEST', { text: 'monster' })}
              >
                <MonsterIcon colour={me.colour} className="size-8" />
                <span>Monster</span>
                <span className="text-[0.85em]">{view.rules.monster}</span>
              </Button>
            </div>
            {plan && (
              <div className="grid w-full grid-cols-3 gap-2 md:flex md:w-auto">
                <Button variant="secondary" onClick={() => setPlan(null)}>
                  Abbrechen
                </Button>
                <Button
                  className="col-span-2"
                  disabled={
                    !canMove ||
                    plan.place === null ||
                    !placeFree ||
                    preview?.way == null ||
                    own.coins < price(plan.kind)
                  }
                  onClick={() => {
                    if (plan.place === null) return
                    act('SUGGEST', {
                      text: plan.kind === 'CANNON' ? 'cannon' : 'barrier',
                      choice: plan.place,
                    })
                    setPlan(null)
                  }}
                >
                  Bauen · {price(plan.kind)}
                </Button>
              </div>
            )}
          </InBar>
          {problem && <Problem>{problem}</Problem>}
        </>
      )}
      {others.length > 0 && (
        <OtherFields fields={others} colours={colours} monsterHealth={view.rules.monsterHealth} />
      )}
    </div>
  )
}

function PlanLine({
  plan,
  preview,
  placeFree,
  price,
}: {
  plan: Plan | null
  preview: ReturnType<typeof previewOf> | null
  placeFree: boolean
  price: (kind: TowerDefenseBuildingKind) => number
}) {
  const { text, blocked } = planLine(plan, preview, placeFree, price)
  return (
    <p
      aria-live="polite"
      data-stage-spot="line"
      className={cn('text-center font-semibold', blocked && 'text-destructive')}
    >
      {text}
    </p>
  )
}

function planLine(
  plan: Plan | null,
  preview: ReturnType<typeof previewOf> | null,
  placeFree: boolean,
  price: (kind: TowerDefenseBuildingKind) => number,
) {
  let text = 'Bau eine Kanone oder Barriere, oder schick ein Monster.'
  let blocked = false
  if (plan && plan.place === null) {
    text = `${KIND_NAMES[plan.kind]} · ${price(plan.kind)}: Tipp auf einen Platz.`
  } else if (plan && !placeFree) {
    text = 'Hier nicht: Der Platz ist belegt'
    blocked = true
  } else if (plan && preview && preview.way === null) {
    text = 'Hier nicht: Weg wäre zu'
    blocked = true
  } else if (plan && preview) {
    const longer = preview.longerBy === 1 ? 'Weg +1 Platz' : `Weg +${preview.longerBy} Plätze`
    text = `${KIND_NAMES[plan.kind]} hier: ${longer}`
  }
  return { text, blocked }
}

function OtherFields({
  fields,
  colours,
  monsterHealth,
}: {
  fields: TowerDefenseField[]
  colours: Record<string, string>
  monsterHealth: number
}) {
  return (
    <section aria-label="Andere Felder" className="grid grid-cols-5 gap-1.5">
      {fields.map((field) => (
        <div key={field.id} className="flex min-w-0 flex-col gap-0.5">
          <p data-stage-spot={`name-${field.id}`} className="truncate text-center text-[0.75em]">
            {field.owner} · {field.coins}
          </p>
          <div className={cn('rounded-sm p-0.5', TEAM_COLOURS[field.team].glass)}>
            <FieldGrid
              field={field}
              colours={colours}
              monsterHealth={monsterHealth}
              size="small"
              onStage
            />
          </div>
        </div>
      ))}
    </section>
  )
}

function Watching({ view }: { view: TowerDefenseView }) {
  return (
    <div className="flex flex-col gap-3">
      <Breakthroughs view={view} className="text-[1.6em]" />
      {view.phase === 'finalWhistle' ? (
        <p role="status" className="panel-lit rounded-md p-3 text-center font-display text-[1.4em]">
          {resultText(view)}
        </p>
      ) : (
        <p>Du schaust in dieser Runde zu und spielst ab der nächsten mit.</p>
      )}
      <OtherFields
        fields={view.fields}
        colours={coloursOf(view)}
        monsterHealth={view.rules.monsterHealth}
      />
    </div>
  )
}
