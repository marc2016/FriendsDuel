import { Dialog } from 'radix-ui'
import { useEffect, useState } from 'react'
import { GameCover } from '@/components/GameCover'
import { GameFilterBar } from '@/components/GameFilterBar'
import { LevelBadge } from '@/components/LevelBadge'
import { useCloseMenu } from '@/components/PhoneMenu'
import { Button } from '@/components/ui/button'
import { useGameChange, type GameChange } from '@/connection/gameChange'
import type { CatalogGame, RoomView } from '@/generated/messages'
import { thinks } from '@/lib/botLevels'
import { matchesFilter, NO_FILTER } from '@/rounds/gameFilter'
import { factsLine } from '@/rounds/presentation'

/** Whether the room plays one game at a time, not an evening of several or voted ones. */
function playsSingleGames(room: RoomView) {
  return room.playlist.length <= 1 && room.vote === null && room.choice.chooser === 'ADMIN'
}

// Friends may still come into the lobby; a game that starts at once has to suit who is there.
function needsPeople(room: RoomView, { soloPlay, roundType }: CatalogGame) {
  const players = room.teams.flatMap((team) => team.players)
  const people = players.filter((player) => player.bot === null)
  const thinking = players.some(({ bot }) => bot !== null && thinks(bot))
  return (
    room.phase !== 'LOBBY' &&
    people.length === 1 &&
    soloPlay === 'IMPOSSIBLE' &&
    !(thinking && roundType.thinkingBotsCanPlay)
  )
}

/**
 * Lets the room admin of a room without a playlist change the game with one tap (issue 457). In
 * the lobby the new game stands ready, during or after a game it is announced at once.
 */
export function ChangeGame({ room, className }: { room: RoomView; className?: string }) {
  const change = useGameChange()
  const closeMenu = useCloseMenu()
  const [open, setOpen] = useState(false)
  if (!change || !playsSingleGames(room)) return null

  const name = room.playlist.length === 0 ? 'Spiel wählen' : 'Spiel wechseln'
  const close = () => {
    setOpen(false)
    closeMenu()
  }
  return (
    <Dialog.Root open={open} onOpenChange={(opens) => (opens ? setOpen(true) : close())}>
      <Dialog.Trigger asChild>
        <Button variant="secondary" className={className}>
          {name}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className="settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-6xl flex-col bg-background text-foreground md:inset-4 md:frame md:shadow-(--panel-shadow) lg:inset-8"
        >
          <header className="flex items-center gap-3 border-b-4 border-(--frame-right) px-4 py-3">
            <Dialog.Title className="min-w-0 flex-1 font-display text-2xl tracking-widest uppercase min-[400px]:text-3xl">
              {name}
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary" aria-label="Schließen" className="size-11 px-0">
                <span aria-hidden="true" className="font-display text-2xl">
                  ✕
                </span>
              </Button>
            </Dialog.Close>
          </header>
          <Games
            room={room}
            change={change}
            onChoose={(game) => {
              change.onChange(game)
              close()
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type GamesProps = {
  room: RoomView
  change: GameChange
  onChoose: (game: string) => void
}

function Games({ room, change: { games, onShowCatalog }, onChoose }: GamesProps) {
  const [filter, setFilter] = useState(NO_FILTER)
  useEffect(onShowCatalog, [onShowCatalog])
  const found = games?.filter(({ roundType }) => matchesFilter(roundType, filter)) ?? []
  const current = room.playlist[0]?.roundType

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-4 md:px-6">
      {(room.phase === 'ROUND' || room.phase === 'ROUND_BREAK') && (
        <p>Das neue Spiel kommt sofort. Das jetzige endet ohne Ergebnis.</p>
      )}
      {games ? (
        <GameFilterBar
          filter={filter}
          onFilter={setFilter}
          found={found.length}
          className="mx-auto w-full max-w-xl"
        />
      ) : (
        <p>Spiele werden geladen …</p>
      )}
      <ul
        aria-label="Spiele"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6"
      >
        {found.map((game) => {
          const { roundType } = game
          // After its end the same game can be played once more.
          const running = roundType.id === current && room.phase !== 'RESULT'
          const alone = needsPeople(room, game)
          const note = running
            ? room.phase === 'LOBBY'
              ? 'Ausgewählt'
              : 'Läuft gerade'
            : alone
              ? 'Nur mit Freunden'
              : roundType.id === current
                ? 'Nochmal spielen'
                : undefined
          return (
            <li key={roundType.id} className="grid grid-cols-1">
              <button
                type="button"
                disabled={running || alone}
                onClick={() => onChoose(roundType.id)}
                className="flex flex-col gap-2 rounded-lg border bg-card p-2 text-left text-card-foreground outline-none enabled:cursor-pointer enabled:hover:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:border-dashed"
              >
                <GameCover roundType={roundType.id} name={roundType.name} form="card" decorative />
                <span className="font-display text-lg leading-tight wrap-break-word hyphens-auto">
                  {roundType.name}
                </span>
                <LevelBadge level={roundType.level} />
                <span className="text-sm text-muted-foreground">{factsLine(roundType)}</span>
                {note && <span className="mt-auto text-sm text-gold">{note}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
