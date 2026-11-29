import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Team } from '@/generated/messages'
import { cn } from '@/lib/utils'

const TEAM_CHOICES: { id: Team; name: string; colours: string }[] = [
  { id: 'RED', name: 'Rot', colours: 'border-team-red has-checked:bg-team-red' },
  { id: 'BLUE', name: 'Blau', colours: 'border-team-blue has-checked:bg-team-blue' },
]

type HomePageProps = {
  onOpenRoom: (nickname: string, team: Team) => void
  problem?: string
}

export function HomePage({ onOpenRoom, problem }: HomePageProps) {
  const [nickname, setNickname] = useState('')
  const [team, setTeam] = useState<Team | null>(null)
  const [teamMissing, setTeamMissing] = useState(false)
  const shownProblem = teamMissing && !team ? 'Bitte wähle ein Team.' : problem

  function openRoom(event: FormEvent) {
    event.preventDefault()
    if (!team) {
      setTeamMissing(true)
      return
    }
    onOpenRoom(nickname, team)
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold tracking-tight">FriendsDuel</h1>
        <p className="text-muted-foreground">Zwei Teams, ein Abend, ein Sieger.</p>
      </header>
      <form
        onSubmit={openRoom}
        className="flex flex-col gap-6 rounded-lg border bg-card p-5 text-card-foreground"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="nickname">Spitzname</Label>
          <Input
            id="nickname"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            autoComplete="off"
          />
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Team</legend>
          <div className="grid grid-cols-2 gap-3">
            {TEAM_CHOICES.map((choice) => (
              <label
                key={choice.id}
                className={cn(
                  'relative flex h-14 items-center justify-center rounded-md border-2 font-semibold has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-ring',
                  choice.colours,
                )}
              >
                <input
                  type="radio"
                  name="team"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  checked={team === choice.id}
                  onChange={() => setTeam(choice.id)}
                />
                {choice.name}
              </label>
            ))}
          </div>
        </fieldset>
        {shownProblem && (
          <p role="alert" className="text-sm text-destructive">
            {shownProblem}
          </p>
        )}
        <Button type="submit" size="lg">
          Raum eröffnen
        </Button>
      </form>
    </main>
  )
}
