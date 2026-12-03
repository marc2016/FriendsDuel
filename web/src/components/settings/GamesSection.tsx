import type { RoomView } from '@/generated/messages'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function GamesSection({ room }: { room: RoomView }) {
  return (
    <div className="flex flex-col gap-3">
      {room.phase !== 'LOBBY' && (
        <p className="text-sm text-muted-foreground">
          Die Einstellungen der Runden stehen während des Abends fest.
        </p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => (
          <li key={position} className="flex flex-col gap-1">
            <span className="font-medium">
              Runde {position + 1} · {nameOfRoundType(room.roundTypes, entry.roundType)}
            </span>
            <span className="text-sm text-muted-foreground">
              {ROUND_TYPE_BLOCKS[entry.roundType]?.summary(entry.settings)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
