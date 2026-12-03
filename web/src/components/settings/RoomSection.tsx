import type { RoomView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'

export function RoomSection({ room }: { room: RoomView }) {
  return (
    <dl className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">Raum-Code</dt>
      <dd className="font-display text-4xl tracking-widest text-gold">{room.code}</dd>
      <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
      <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
    </dl>
  )
}
