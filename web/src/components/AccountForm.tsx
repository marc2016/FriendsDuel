import { useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AccountForm({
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
