import { useState } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { IslandBuilding, IslandDuelView, IslandResource } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { BUILDING_ARTS } from '@/looks/islandDuel/islandArt'
import { fieldSize } from '@/rounds/fieldSize'
import { StillPicture } from '@/rounds/moving/StillPicture'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { BOARD_RATIO } from './board'
import { CornerPlace, IslandBoard, RoadPlace } from './IslandBoard'
import { IslandResults } from './IslandResults'
import {
  BUILDINGS,
  BUILDING_NAMES,
  RESOURCES,
  RESOURCE_NAMES,
  SWAP,
  TEAM_NAMES,
  canPay,
  countIn,
  newsText,
  priceOf,
  resultText,
  roundText,
  teamIn,
} from './islandText'
import { Dice, ResourcePicture, Stock } from './Stock'

const PLACES_OF = { ROAD: 'roads', VILLAGE: 'villages', CASTLE: 'castles' } as const

/**
 * The own view of a player: the island, on which the builder of the round chooses a place and the
 * others leave a tip, and below it the stock of the team and what it can do.
 */
export function IslandDuelPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as IslandDuelView
  const [chosen, setChosen] = useState<IslandBuilding | 'SWAP' | null>(null)
  const own = view.myTeam ? teamIn(view, view.myTeam) : null
  const builds = allowedActions.includes('ANSWER')
  const tips = allowedActions.includes('SUGGEST')
  const settles = view.phase === 'settling'
  const over = view.phase === 'result' || view.phase === 'over'
  const placesFor = (building: IslandBuilding) => view.places?.[PLACES_OF[building]].length ?? 0
  const mayChoose = (building: IslandBuilding) =>
    placesFor(building) > 0 && (tips || (own !== null && canPay(view, own.stock, building)))
  const building =
    settles && (builds || tips)
      ? 'VILLAGE'
      : view.phase === 'building' && chosen && chosen !== 'SWAP' && mayChoose(chosen)
        ? chosen
        : null

  const canSwap = own !== null && RESOURCES.some((each) => countIn(own.stock, each) >= SWAP)
  const send = (text: string) => act(builds ? 'ANSWER' : 'SUGGEST', { text })

  return (
    <div
      className="beside-the-field flex flex-col gap-1 md:gap-2"
      style={fieldSize(BOARD_RATIO, 5)}
    >
      <Headline view={view} builds={builds} tips={tips} building={building} />
      <div className="parts-beside-the-field grid gap-1 md:grid-cols-[minmax(0,1fr)_17rem] md:items-center md:gap-4">
        <div
          data-stage-spot="field"
          className="studio-field mx-auto w-full max-md:max-w-[calc((100dvh-var(--footer-height,0px)-20rem)*0.87)]"
          style={fieldSize(BOARD_RATIO, 5)}
        >
          <IslandBoard island={view} tips={view.tips}>
            {building === 'ROAD' &&
              view.places?.roads.map((road, index) => (
                <RoadPlace
                  key={`${road.from} ${road.to}`}
                  road={road}
                  label={`Weg, Bauplatz ${index + 1}`}
                  onChoose={() => send(`road ${road.from} ${road.to}`)}
                />
              ))}
            {(building === 'VILLAGE' || building === 'CASTLE') &&
              view.places?.[PLACES_OF[building]].map((corner, index) => (
                <CornerPlace
                  key={corner}
                  corner={corner}
                  label={`${BUILDING_NAMES[building]}, Bauplatz ${index + 1}`}
                  onChoose={() => send(`${building.toLowerCase()} ${corner}`)}
                />
              ))}
          </IslandBoard>
        </div>
        <div className="flex min-w-0 flex-col gap-1 md:gap-3">
          {problem && <Problem>{problem}</Problem>}
          {over && <IslandResults view={view} />}
          {settles && (
            <p className="text-center text-sm md:text-base">
              Ein Dorf bekommt Rohstoffe von jedem Feld, an dessen Ecke es steht.
            </p>
          )}
          {!over && !settles && own && (
            <Stock
              stock={own.stock}
              harvest={own.harvest}
              label={`Vorrat von Team ${TEAM_NAMES[own.team]}`}
              className="md:grid-cols-2 md:gap-2"
            />
          )}
          {view.phase === 'rolling' && builds && (
            <Button size="lg" className="w-full text-xl" onClick={() => send('roll')}>
              Würfeln!
            </Button>
          )}
          {view.phase === 'building' && builds && chosen === 'SWAP' && canSwap ? (
            <SwapPanel
              view={view}
              onSwap={(given, taken) => {
                send(`swap ${given} ${taken}`)
                setChosen(null)
              }}
              onClose={() => setChosen(null)}
            />
          ) : (
            view.phase === 'building' &&
            (builds || tips) && (
              <div className="flex gap-1 md:flex-col md:gap-3">
                <div
                  role="group"
                  aria-label={builds ? 'Bauen' : 'Tipp geben'}
                  className="grid min-w-0 flex-3 grid-cols-3 gap-1 md:gap-2"
                >
                  {BUILDINGS.map((each) => (
                    <BuildButton
                      key={each}
                      view={view}
                      building={each}
                      pressed={building === each}
                      disabled={!mayChoose(each)}
                      onPress={() => setChosen(building === each ? null : each)}
                    />
                  ))}
                </div>
                {builds && (
                  <div className="grid min-w-0 flex-2 grid-cols-2 gap-1 md:gap-2">
                    <Button
                      variant="secondary"
                      className="h-16 px-0 text-sm whitespace-normal md:h-11"
                      disabled={!canSwap}
                      onClick={() => setChosen('SWAP')}
                    >
                      Tausch
                    </Button>
                    <Button className="h-16 px-0 text-sm md:h-11" onClick={() => send('done')}>
                      Fertig
                    </Button>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}

function Headline({
  view,
  builds,
  tips,
  building,
}: {
  view: IslandDuelView
  builds: boolean
  tips: boolean
  building: IslandBuilding | null
}) {
  const own = view.myTeam && teamIn(view, view.myTeam)
  let text = newsText(view)
  if (view.phase === 'settling' && builds) {
    text = 'Setz euer Dorf!'
  } else if (view.phase === 'rolling' && builds) {
    text = 'Du würfelst!'
  } else if (view.phase === 'building' && builds) {
    text = building
      ? `Wohin mit ${building === 'CASTLE' ? 'der Burg' : building === 'ROAD' ? 'dem Weg' : 'dem Dorf'}?`
      : 'Du baust!'
  } else if (tips && own) {
    text = `Gib ${own.builder} einen Tipp!`
  } else if (view.phase === 'result' || view.phase === 'over') {
    text = resultText(view)
  }
  return (
    <div className="flex flex-col items-center text-center">
      <p className="flex flex-wrap justify-center gap-x-3 text-sm md:text-lg">
        <span>{roundText(view)}</span>
        {view.teams.map(({ team, points }) => (
          <span key={team} className={team === 'RED' ? 'text-team-red' : 'text-team-blue'}>
            {TEAM_NAMES[team]} {points}
          </span>
        ))}
        <span>Ziel {view.target}</span>
      </p>
      <div className="flex min-h-8 items-center gap-2">
        {view.dice && <Dice dice={view.dice} className="size-6 md:size-8" />}
        <p aria-live="polite" className="font-display text-xl leading-tight text-gold md:text-2xl">
          {text}
        </p>
      </div>
    </div>
  )
}

function BuildButton({
  view,
  building,
  pressed,
  disabled,
  onPress,
}: {
  view: IslandDuelView
  building: IslandBuilding
  pressed: boolean
  disabled: boolean
  onPress: () => void
}) {
  const price = priceOf(view, building)
  const priceText = price
    .map(({ resource, count }) => `${count} ${RESOURCE_NAMES[resource]}`)
    .join(', ')
  return (
    <Button
      variant="secondary"
      aria-label={`${BUILDING_NAMES[building]} für ${priceText}`}
      aria-pressed={pressed}
      disabled={disabled}
      className={cn('h-16 flex-col gap-0 px-0 text-sm', pressed && 'outline-3 outline-gold')}
      onClick={onPress}
    >
      <span className="flex flex-col items-center md:flex-row md:gap-1">
        <StillPicture
          art={BUILDING_ARTS[view.myTeam ?? 'RED'][building]}
          colour=""
          className="size-6"
        />
        <span className="leading-4">{BUILDING_NAMES[building]}</span>
      </span>
      <span className="flex">
        {price.flatMap(({ resource, count }) =>
          Array.from({ length: count }, (_, index) => (
            <ResourcePicture
              key={`${resource} ${index}`}
              resource={resource}
              className="size-3.5"
            />
          )),
        )}
      </span>
    </Button>
  )
}

/** Three equal cards go, one of another kind comes; takes the place of the buttons meanwhile. */
function SwapPanel({
  view,
  onSwap,
  onClose,
}: {
  view: IslandDuelView
  onSwap: (given: IslandResource, taken: IslandResource) => void
  onClose: () => void
}) {
  const stock = teamIn(view, view.myTeam!).stock
  const offered = RESOURCES.filter((resource) => countIn(stock, resource) >= SWAP)
  const [picked, setPicked] = useState<IslandResource | null>(null)
  const given = picked && offered.includes(picked) ? picked : offered[0]
  if (!given) return null
  return (
    <section aria-label="Tauschen" className="panel flex w-full max-w-xl flex-col gap-1 p-2">
      <div className="flex items-center gap-1" role="group" aria-label="Du gibst">
        <span className="w-20 shrink-0">3 geben:</span>
        {offered.map((resource) => (
          <Button
            key={resource}
            variant="secondary"
            aria-pressed={given === resource}
            className={cn('h-11 flex-1 px-1', given === resource && 'outline-3 outline-gold')}
            onClick={() => setPicked(resource)}
          >
            <ResourcePicture resource={resource} className="size-6" />
            <span className="sr-only">{RESOURCE_NAMES[resource]}</span>
          </Button>
        ))}
        <Button variant="secondary" aria-label="Tauschen schließen" onClick={onClose}>
          ✕
        </Button>
      </div>
      <div className="flex items-center gap-1" role="group" aria-label="Du bekommst">
        <span className="w-20 shrink-0">1 holen:</span>
        {RESOURCES.filter((resource) => resource !== given).map((resource) => (
          <Button
            key={resource}
            className="h-11 flex-1 px-1"
            onClick={() => onSwap(given, resource)}
          >
            <ResourcePicture resource={resource} className="size-6" />
            <span className="sr-only">{RESOURCE_NAMES[resource]}</span>
          </Button>
        ))}
      </div>
    </section>
  )
}
