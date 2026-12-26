import { useEffect } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { AccountForm } from '@/components/AccountForm'
import { Stage } from '@/components/Stage'
import { FOOTER_LINK } from '@/lib/footerLink'
import type { LeaderboardEntryView, LeaderboardView } from '@/generated/messages'

type LeaderboardPageProps = {
  onShowLeaderboard: () => void
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  account?: SignedInPlayer
  leaderboard?: LeaderboardView
  problem?: string
}

export function LeaderboardPage({
  onShowLeaderboard,
  onRegister,
  onSignIn,
  account,
  leaderboard,
  problem,
}: LeaderboardPageProps) {
  const signedInAs = account?.username

  useEffect(() => {
    if (signedInAs) {
      onShowLeaderboard()
    }
  }, [signedInAs, onShowLeaderboard])

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8 md:max-w-3xl">
        <h1 className="text-center font-display text-5xl tracking-wide uppercase">Bestenliste</h1>
        {account ? (
          leaderboard && <Ranking entries={leaderboard.entries} />
        ) : (
          <>
            <p className="stage-caption text-muted-foreground">
              Melde dich an oder registriere dich, um die Bestenliste zu sehen.
            </p>
            <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
          </>
        )}
        <footer className="text-center">
          <a href="/" className={FOOTER_LINK}>
            Zur Startseite
          </a>
        </footer>
      </main>
    </Stage>
  )
}

function Ranking({ entries }: { entries: LeaderboardEntryView[] }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card text-card-foreground">
      <table aria-label="Bestenliste" className="w-full text-left">
        <thead className="text-sm text-muted-foreground">
          <tr>
            <th className="p-2">Platz</th>
            <th className="p-2">Spitzname</th>
            <th className="p-2 text-right">Siege</th>
            <th className="p-2 text-right">Abende</th>
            <th className="p-2 text-right">Quote</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, position) => (
            <tr key={position} className="border-t">
              <td className="p-2 font-display text-xl">{entry.place}</td>
              <td className="p-2 break-all">{entry.nickname}</td>
              <td className="p-2 text-right">{entry.won}</td>
              <td className="p-2 text-right">{entry.played}</td>
              <td className="p-2 text-right whitespace-nowrap">{entry.winRate} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
