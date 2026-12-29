import { useEffect, type ReactNode } from 'react'
import { GameCover } from '@/components/GameCover'
import { GameFilterBar } from '@/components/GameFilterBar'
import { LevelBadge } from '@/components/LevelBadge'
import { LibraryLink } from '@/components/LibraryLink'
import { MusicSwitch } from '@/components/MusicSwitch'
import { Stage } from '@/components/Stage'
import type { CatalogGame, SoloPlay } from '@/generated/messages'
import { FOOTER_LINK } from '@/lib/footerLink'
import { addressOfGame } from '@/lib/libraryAddress'
import { matchesFilter, type GameFilter } from '@/rounds/gameFilter'
import { factsLine } from '@/rounds/presentation'

type GameLibraryPageProps = {
  /** Undefined until the server has answered. */
  games?: CatalogGame[]
  filter: GameFilter
  onFilter: (filter: GameFilter) => void
  onShowCatalog: () => void
  onGo: (address: string) => void
  accountField?: ReactNode
  notice?: string
}

const SOLO_PLAY: Record<SoloPlay, string> = {
  AGAINST_BOTS: 'Mit Bots spielbar',
  ALONE: 'Allein ausprobieren',
  IMPOSSIBLE: 'Nur mit Freunden',
}

/** Every game on offer as a card that leads to its details (issue 248). */
export function GameLibraryPage({
  games,
  filter,
  onFilter,
  onShowCatalog,
  onGo,
  accountField,
  notice,
}: GameLibraryPageProps) {
  useEffect(onShowCatalog, [onShowCatalog])
  const found = games?.filter(({ roundType }) => matchesFilter(roundType, filter)) ?? []

  return (
    <Stage>
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        {accountField}
        <MusicSwitch />
      </div>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 py-8 max-md:pt-16 md:max-w-7xl md:px-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-display text-4xl tracking-wide uppercase md:text-5xl">
            Spielebibliothek
          </h1>
          <p className="bg-ink px-2 py-0.5">
            Such dir ein Spiel aus und spiel es sofort, mit Freunden oder mit Bots.
          </p>
        </header>
        {notice && (
          <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
            {notice}
          </p>
        )}
        {games === undefined && <p className="stage-caption mx-auto">Spiele werden geladen …</p>}
        {games?.length === 0 && (
          <p className="stage-caption mx-auto">Gerade ist kein Spiel verfügbar.</p>
        )}
        {games && games.length > 0 && (
          <GameFilterBar
            filter={filter}
            onFilter={onFilter}
            found={found.length}
            className="mx-auto w-full max-w-xl"
          />
        )}
        <ul
          aria-label="Spiele"
          className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          {found.map(({ roundType, soloPlay }) => (
            <li key={roundType.id} className="grid grid-cols-1">
              <LibraryLink
                href={addressOfGame(roundType.id)}
                onGo={onGo}
                className="flex flex-col gap-2 rounded-lg border bg-card p-2 text-card-foreground outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                <GameCover roundType={roundType.id} name={roundType.name} form="card" decorative />
                <span className="font-display text-lg leading-tight wrap-break-word hyphens-auto">
                  {roundType.name}
                </span>
                <LevelBadge level={roundType.level} />
                <span className="text-sm text-muted-foreground">{factsLine(roundType)}</span>
                <span className="mt-auto text-sm text-gold">{SOLO_PLAY[soloPlay]}</span>
              </LibraryLink>
            </li>
          ))}
        </ul>
        <footer className="mt-auto text-center">
          <LibraryLink href="/" onGo={onGo} className={FOOTER_LINK}>
            Zur Startseite
          </LibraryLink>
        </footer>
      </main>
    </Stage>
  )
}
