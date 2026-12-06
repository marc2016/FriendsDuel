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
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-display text-5xl tracking-wide uppercase">
            Raum <span className="text-gold">{code}</span>
          </h1>
          <p className="text-muted-foreground">Wähle deinen Spitznamen und dein Team.</p>
        </header>
        <SeatForm submitLabel="Beitreten" onSubmit={onJoin} account={account} problem={problem} />
        <section aria-label="Zuschauen" className="flex flex-col gap-2 text-center">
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
