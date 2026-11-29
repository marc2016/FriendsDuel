import { SeatForm } from '@/components/SeatForm'
import type { Team } from '@/generated/messages'

type JoinPageProps = {
  code: string
  onJoin: (nickname: string, team: Team) => void
  problem?: string
}

export function JoinPage({ code, onJoin, problem }: JoinPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-display text-5xl tracking-wide uppercase">
          Raum <span className="text-gold">{code}</span>
        </h1>
        <p className="text-muted-foreground">Wähle deinen Spitznamen und dein Team.</p>
      </header>
      <SeatForm submitLabel="Beitreten" onSubmit={onJoin} problem={problem} />
    </main>
  )
}
