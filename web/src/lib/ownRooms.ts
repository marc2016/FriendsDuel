import type { RoomOfAccountView } from '@/generated/messages'

/** Without rooms the start page keeps the space for the rest, unless there is a problem to tell. */
export function showsOwnRooms(ownRooms: RoomOfAccountView[] | undefined, problem?: string) {
  return ownRooms !== undefined && (ownRooms.length > 0 || problem !== undefined)
}
