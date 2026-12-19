import type { SignedInPlayer } from '@/account/account'
import { SeatForm } from '@/components/SeatForm'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import type { Avatar, Team } from '@/generated/messages'

type JoinPageProps = {
  code: string
  onJoin: (nickname: string, team: Team, avatar: Avatar) => void
  onWatch: () => void
  account?: SignedInPlayer
  problem?: string
}

export function JoinPage({ code, onJoin, onWatch, account, problem }: JoinPageProps) {
  return (
    <Stage>
      {/* Every screen but a phone: the room and watching on the left, the seat on the right (issue 178). */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8 md:grid md:max-w-5xl md:grid-cols-2 md:content-center md:gap-x-10">
        <header className="flex flex-col items-center gap-2 text-center md:col-start-1 md:self-end">
          <h1 className="font-display text-5xl tracking-wide uppercase">
            Raum <span className="text-gold">{code}</span>
          </h1>
          <p className="text-muted-foreground">Wähle deinen Spitznamen und dein Team.</p>
        </header>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
          <SeatForm submitLabel="Beitreten" onSubmit={onJoin} account={account} problem={problem} />
        </div>
        <section
          aria-label="Zuschauen"
          className="flex flex-col gap-2 text-center md:col-start-1 md:self-start"
        >
          <p className="text-sm text-muted-foreground">
            Für einen Fernseher: ohne Spitznamen und ohne Team, nur zum Anschauen.
          </p>
          <Button variant="secondary" onClick={onWatch}>
            Zuschauen
          </Button>
        </section>
      </main>
    </Stage>
  )
}
