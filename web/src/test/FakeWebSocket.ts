import type { ServerMessageUnion } from '@/generated/messages'

export class FakeWebSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSED = 3
  static latest: FakeWebSocket

  readyState: number = FakeWebSocket.OPEN
  readonly sent: unknown[] = []

  constructor(readonly url: string) {
    super()
    FakeWebSocket.latest = this
  }

  send(data: string) {
    this.sent.push(JSON.parse(data))
  }

  close() {
    this.readyState = FakeWebSocket.CLOSED
  }

  receive(message: ServerMessageUnion) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }))
  }
}
