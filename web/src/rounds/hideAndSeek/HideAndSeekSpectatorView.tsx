import { HIDE_AND_SEEK_PALETTE } from '@/looks/hideAndSeekWorld/palette'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { HideAndSeekEffectUnion, HideAndSeekView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { HalfResults } from './HalfResults'
import { placeShown } from './HideAndSeekPhoneView'
import { TEAM_NAMES, costumeText, foundText, otherTeam, revealText } from './hideAndSeekText'
import { tvLayout } from './tvLayout'
import { useWatch } from './useWatch'
import { WorldOverview } from './WorldOverview'
import { WorldWindows } from './WorldWindows'

/** The TV shows only what both teams may see: never where somebody hides. */
export function HideAndSeekSpectatorView({ content }: SpectatorViewProps) {
  const view = content as HideAndSeekView
  const watch = useWatch(view)
  const caught = useCaught()
  const hiders = TEAM_NAMES[view.hiders]
  const seekers = TEAM_NAMES[otherTeam(view.hiders)]

  if (view.phase === 'hiding') {
    return (
      <div className="flex h-full w-full flex-col items-center gap-[1.5cqmin] p-[2cqmin]">
        <h2 data-stage-text className="font-display text-round-answer text-gold">
          {hiders} versteckt sich · {seekers} merkt sich, was wo steht
        </h2>
        <WorldOverview
          edge={view.edge}
          things={view.things}
          label="Karte der Welt mit allen Gegenständen"
          className="min-h-0 max-w-full flex-1"
        />
      </div>
    )
  }
  if (view.phase === 'seeking') {
    const names = view.figures.filter(({ seeks }) => seeks).map(({ nickname }) => nickname)
    const { windows, map } = tvLayout(names)
    return (
      <div className="flex h-full w-full flex-col gap-[1cqmin] p-[1.5cqmin]">
        <h2
          data-stage-text
          aria-live="polite"
          className="text-center font-display text-round-answer text-gold"
        >
          {caught ?? `Team ${seekers} sucht · ${foundText(view)}`}
        </h2>
        <div className="relative min-h-0 flex-1">
          <WorldWindows
            watch={watch}
            windows={windows}
            label="Die Welt im Licht der Taschenlampen"
            className="absolute inset-0"
          />
          {windows.map((window) => (
            <p
              key={String(window.follow)}
              data-stage-panel
              data-stage-text
              className="absolute px-[1cqmin] font-display text-round-line"
              style={{
                left: `${window.x * 100}%`,
                top: `${window.y * 100}%`,
                backgroundColor: HIDE_AND_SEEK_PALETTE.nameplate,
              }}
            >
              {String(window.follow)}
            </p>
          ))}
          <div
            className="absolute flex items-end justify-end"
            style={{
              left: `${map.x * 100}%`,
              top: `${map.y * 100}%`,
              width: `${map.width * 100}%`,
              height: `${map.height * 100}%`,
            }}
          >
            <WorldOverview
              edge={view.edge}
              watch={watch}
              label="Karte mit den Suchern"
              className="m-auto max-h-full w-full max-w-full object-contain"
            />
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="flex h-full w-full flex-col gap-[1.5cqmin] p-[2cqmin]">
      <h2
        data-stage-text
        aria-live="polite"
        className="text-center font-display text-round-answer text-gold"
      >
        {view.phase === 'reveal' ? revealText(view) || 'Licht an!' : 'Alle Verstecke sind auf'}
      </h2>
      <div className="relative min-h-0 flex-1">
        <WorldWindows
          watch={watch}
          windows={[{ x: 0, y: 0, width: 1, height: 1, follow: placeShown(view) }]}
          label="Die Kamera zeigt die Verstecke"
          className="absolute inset-0"
        />
      </div>
      <HalfResults results={view.results} large />
    </div>
  )
}

function useCaught() {
  const latest = useLatestShowMoment(
    (moment) =>
      moment.type === 'roundEffect' &&
      (moment.effect.type === 'hiderCaught' || moment.effect.type === 'nobodyCaught'),
  )
  if (latest?.moment.type !== 'roundEffect') {
    return undefined
  }
  const effect = latest.moment.effect as HideAndSeekEffectUnion
  if (effect.type === 'nobodyCaught') {
    return `${effect.by} liegt daneben: Licht aus!`
  }
  if (effect.type !== 'hiderCaught') {
    return undefined
  }
  return effect.costume
    ? `${effect.by} findet ${effect.player}: ${costumeText(effect.costume)}!`
    : `${effect.by} findet ${effect.player}!`
}
