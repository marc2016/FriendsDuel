import { useState, type FormEvent } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { Logo } from '@/components/Logo'
import { Problem } from '@/components/Problem'
import { SeatForm } from '@/components/SeatForm'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Avatar, Team } from '@/generated/messages'

type HomePageProps = {
  onOpenRoom: (nickname: string, team: Team, avatar: Avatar) => void
  onFindRoom: (code: string) => void
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  onSignOut: () => void
  account?: SignedInPlayer
  problem?: string
  notice?: string
}

export function HomePage({
  onOpenRoom,
  onFindRoom,
  onRegister,
  onSignIn,
  onSignOut,
  account,
  problem,
  notice,
}: HomePageProps) {
  const [code, setCode] = useState('')
  const [lastAttempt, setLastAttempt] = useState<'findRoom' | 'openRoom' | 'account'>('findRoom')

  function findRoom(event: FormEvent) {
    event.preventDefault()
    setLastAttempt('findRoom')
    onFindRoom(code)
  }

  function openRoom(nickname: string, team: Team, avatar: Avatar) {
    setLastAttempt('openRoom')
    onOpenRoom(nickname, team, avatar)
  }

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="flex justify-center">
            <Logo className="text-7xl sm:text-8xl" />
          </h1>
          <p className="text-muted-foreground">Zwei Teams, ein Abend, ein Sieger.</p>
        </header>
        {notice && (
          <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
            {notice}
          </p>
        )}
        <form
          aria-label="Mit Code beitreten"
          onSubmit={findRoom}
          className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
        >
          <Label htmlFor="code">Raum-Code</Label>
          <div className="flex gap-3">
            <Input
              id="code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              className="font-mono tracking-widest uppercase"
            />
            <Button type="submit" variant="secondary" size="lg">
              Raum suchen
            </Button>
          </div>
          {problem && lastAttempt === 'findRoom' && <Problem>{problem}</Problem>}
        </form>
        <SeatForm
          submitLabel="Raum eröffnen"
          onSubmit={openRoom}
          problem={lastAttempt === 'openRoom' ? problem : undefined}
        />
        {account ? (
          <SignedInAccount account={account} onSignOut={onSignOut} />
        ) : (
          <AccountForm
            onRegister={(username, password) => {
              setLastAttempt('account')
              onRegister(username, password)
            }}
            onSignIn={(username, password) => {
              setLastAttempt('account')
              onSignIn(username, password)
            }}
            problem={lastAttempt === 'account' ? problem : undefined}
          />
        )}
        <footer className="text-center">
          <a
            href="/admin"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Admin-Bereich
          </a>
        </footer>
      </main>
    </Stage>
  )
}

function SignedInAccount({
  account,
  onSignOut,
}: {
  account: SignedInPlayer
  onSignOut: () => void
}) {
  return (
    <section
      aria-label="Konto"
      className="flex items-center justify-between gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <p className="min-w-0 break-words">Angemeldet als {account.nickname}</p>
      <Button type="button" variant="secondary" onClick={onSignOut}>
        Abmelden
      </Button>
    </section>
  )
}

function AccountForm({
  onRegister,
  onSignIn,
  problem,
}: {
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  problem?: string
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  function signIn(event: FormEvent) {
    event.preventDefault()
    onSignIn(username, password)
  }

  return (
    <form
      aria-label="Konto"
      onSubmit={signIn}
      className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <Label htmlFor="username">Benutzername</Label>
      <Input
        id="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        autoComplete="username"
      />
      <Label htmlFor="password">Passwort</Label>
      <Input
        id="password"
        type="password"
        value={password}
        autoComplete="current-password"
        onChange={(event) => setPassword(event.target.value)}
      />
      {problem && <Problem>{problem}</Problem>}
      <div className="grid grid-cols-2 gap-3">
        <Button type="submit" variant="secondary" size="lg">
          Anmelden
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => onRegister(username, password)}
        >
          Registrieren
        </Button>
      </div>
    </form>
  )
}
