import type { MuseumNightView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { TEAM_NAMES, otherTeam, outText } from './museumNightText'
import { MuseumResults } from './MuseumResults'
import { MuseumWindow } from './MuseumWindow'
import { useMuseumWatch } from './useMuseumWatch'
import { useNews } from './useNews'

/** The TV shows only what the watching team sees too: the light and who stands in it. */
export function MuseumNightSpectatorView({ content }: SpectatorViewProps) {
  const view = content as MuseumNightView
  const watch = useMuseumWatch(view)
  const news = useNews()
  const sneakers = TEAM_NAMES[view.sneakers]
  const watchers = TEAM_NAMES[otherTeam(view.sneakers)]
  const over = view.phase === 'result' || view.phase === 'over'

  return (
    <div className="flex h-full w-full flex-col gap-[1cqmin] p-[1.5cqmin]">
      <h2
        data-stage-text
        aria-live="polite"
        className="text-center font-display text-round-answer text-gold"
      >
        {view.phase === 'ready' && `${sneakers} schleicht · ${watchers} passt auf`}
        {view.phase === 'playing' && (news ?? outText(view.out, view.places.length))}
        {over && outText(view.out, view.places.length)}
      </h2>
      <MuseumWindow
        watch={watch}
        shown="whole"
        label="Das ganze Museum"
        className="min-h-0 w-full flex-1"
      />
      {over && <MuseumResults results={view.results} large />}
    </div>
  )
}
