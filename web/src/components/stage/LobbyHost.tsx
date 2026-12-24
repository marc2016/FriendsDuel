import { SpeakingHost } from '@/components/stage/SpeakingHost'
import type { RoomView } from '@/generated/messages'
import { lobbyLine } from './lobbyLine'

/** The host says what the room is waiting for. */
export function LobbyHost({ room }: { room: RoomView }) {
  return <SpeakingHost testId="lobby-host" says={lobbyLine(room)} />
}
