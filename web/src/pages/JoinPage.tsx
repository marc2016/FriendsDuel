import type { ReactNode } from 'react'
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
  accountField?: ReactNode
  problem?: string
}

export function JoinPage({ code, onJoin, onWatch, account, accountField, problem }: JoinPageProps) {
  return (
    <Stage>
      <div className="absolute top-3 right-3 z-10">{accountField}</div>
      {/* Every screen but a phone: the room and watching on the left, the seat on the right (issue 178),
          both equally high (issue 208). */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8 max-md:pt-16 md:max-w-5xl">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-display text-5xl tracking-wide uppercase">
            Raum <span className="text-gold">{code}</span>
          </h1>
          <p className="stage-caption text-muted-foreground">
            Wähle deinen Spitznamen und dein Team.
          </p>
        </header>
        <div className="contents md:grid md:grid-cols-2 md:gap-x-10">
          <div className="md:col-start-2 md:row-start-1 md:grid">
            <SeatForm
              submitLabel="Beitreten"
              onSubmit={onJoin}
              account={account}
              problem={problem}
            />
          </div>
          <section
            aria-label="Zuschauen"
            className="flex flex-col justify-center gap-3 rounded-lg border bg-card p-5 text-center text-card-foreground md:col-start-1 md:row-start-1"
          >
            <p className="text-sm text-muted-foreground">
              Für einen Fernseher: ohne Spitznamen und ohne Team, nur zum Anschauen.
            </p>
            <Button variant="secondary" onClick={onWatch}>
              Zuschauen
            </Button>
          </section>
        </div>
      </main>
    </Stage>
  )
}
