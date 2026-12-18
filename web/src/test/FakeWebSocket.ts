import type { ServerMessageUnion } from '@/generated/messages'

export class FakeWebSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSED = 3
  static latest: FakeWebSocket

  readyState: number = FakeWebSocket.OPEN
  readonly sent: unknown[] = []
  /** The clock syncs sent, apart from {@link sent}: they go out by themselves at any time. */
  readonly clockSyncs: unknown[] = []

  constructor(readonly url: string) {
    super()
    FakeWebSocket.latest = this
  }

  send(data: string) {
    const message = JSON.parse(data) as { type: string }
    if (message.type === 'syncClock') {
      this.clockSyncs.push(message)
    } else {
      this.sent.push(message)
    }
  }

  close() {
    this.readyState = FakeWebSocket.CLOSED
  }

  open() {
    this.readyState = FakeWebSocket.OPEN
    this.dispatchEvent(new Event('open'))
  }

  fail() {
    this.readyState = FakeWebSocket.CLOSED
    this.dispatchEvent(new Event('close'))
  }

  receive(message: ServerMessageUnion) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }))
  }
}
