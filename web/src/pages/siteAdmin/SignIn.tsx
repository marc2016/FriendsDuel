import { useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CARD } from '@/pages/siteAdmin/card'

export function SignIn({
  problem,
  onSignIn,
  onSignInWithAccount,
}: {
  problem?: string
  onSignIn: (secret: string) => void
  onSignInWithAccount: (username: string, password: string) => void
}) {
  const [secret, setSecret] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  function signIn(event: FormEvent) {
    event.preventDefault()
    onSignIn(secret)
  }

  function signInWithAccount(event: FormEvent) {
    event.preventDefault()
    onSignInWithAccount(username, password)
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      {problem && <Problem>{problem}</Problem>}
      <form aria-label="Anmeldung" onSubmit={signIn} className={`flex flex-col gap-3 ${CARD}`}>
        <Label htmlFor="secret">Geheimnis</Label>
        <Input
          id="secret"
          type="password"
          value={secret}
          onChange={(event) => setSecret(event.target.value)}
          autoComplete="current-password"
        />
        <Button type="submit" size="lg">
          Anmelden
        </Button>
      </form>
      <form
        aria-label="Anmeldung mit Konto"
        onSubmit={signInWithAccount}
        className={`flex flex-col gap-3 ${CARD}`}
      >
        <p className="text-sm text-muted-foreground">
          Oder als Super-Admin mit deinem eigenen Konto:
        </p>
        <Label htmlFor="username">Benutzername</Label>
        <Input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          autoCapitalize="none"
        />
        <Label htmlFor="password">Passwort</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />
        <Button type="submit" size="lg" variant="secondary">
          Mit Konto anmelden
        </Button>
      </form>
    </div>
  )
}
