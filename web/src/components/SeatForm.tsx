import { useState, type FormEvent } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { randomAvatar } from '@/avatar/randomAvatar'
import { rememberAvatar, rememberedAvatar } from '@/avatar/rememberedAvatar'
import { FigureField } from '@/components/FigureField'
import { PlayAlongSwitch, usePlayAlong } from '@/components/PlayAlongSwitch'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Avatar, Team } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const TEAM_CHOICES: { id: Team; name: string }[] = [
  { id: 'RED', name: 'Rot' },
  { id: 'BLUE', name: 'Blau' },
]

type SeatFormProps = {
  submitLabel: string
  onSubmit: (nickname: string, team: Team, avatar: Avatar) => void
  /** Offers to only run the evening instead of taking a place. */
  onSubmitWithoutPlaying?: () => void
  account?: SignedInPlayer
  problem?: string
}

export function SeatForm({
  submitLabel,
  onSubmit,
  onSubmitWithoutPlaying,
  account,
  problem,
}: SeatFormProps) {
  const [playAlong, setPlayAlong] = usePlayAlong()
  const playing = !onSubmitWithoutPlaying || playAlong
  const [nickname, setNickname] = useState(account?.nickname ?? '')
  const [team, setTeam] = useState<Team | null>(null)
  const [teamMissing, setTeamMissing] = useState(false)
  const [avatar, setAvatar] = useState(
    () => account?.avatar ?? rememberedAvatar() ?? randomAvatar(),
  )
  const [prefilledFor, setPrefilledFor] = useState(account?.username)
  const [edited, setEdited] = useState(false)
  // An account resumed after the form is shown prefills it, unless the player already began.
  if (account && account.username !== prefilledFor) {
    setPrefilledFor(account.username)
    if (!edited) {
      setNickname(account.nickname)
      setAvatar(account.avatar ?? avatar)
    }
  }
  const shownProblem = playing && teamMissing && !team ? 'Bitte wähle ein Team.' : problem

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!playing) {
      onSubmitWithoutPlaying()
      return
    }
    if (!team) {
      setTeamMissing(true)
      return
    }
    rememberAvatar(avatar)
    onSubmit(nickname, team, avatar)
  }

  // On a small laptop the parts move closer together, so that the start page needs no scrolling.
  return (
    <form
      aria-label={submitLabel}
      onSubmit={submit}
      className="flex flex-col gap-6 rounded-lg border bg-card p-5 text-card-foreground md:[@media(height<50rem)]:gap-3 md:[@media(height<50rem)]:p-4"
    >
      {onSubmitWithoutPlaying && <PlayAlongSwitch playing={playing} onChange={setPlayAlong} />}
      {playing && (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="nickname">Spitzname</Label>
            <Input
              id="nickname"
              value={nickname}
              onChange={(event) => {
                setEdited(true)
                setNickname(event.target.value)
              }}
              autoComplete="off"
            />
          </div>
          <FigureField
            avatar={avatar}
            team={team ?? undefined}
            onChange={(changed) => {
              setEdited(true)
              setAvatar(changed)
            }}
          />
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Team</legend>
            <div className="grid grid-cols-2 gap-3">
              {TEAM_CHOICES.map((choice) => (
                <label
                  key={choice.id}
                  className={cn(
                    'relative flex h-14 md:[@media(height<50rem)]:h-12 items-center justify-center rounded-md border-2 font-semibold has-checked:text-ink has-focus-visible:ring-2 has-focus-visible:ring-ring',
                    TEAM_COLOURS[choice.id].choice,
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
        </>
      )}
      {shownProblem && <Problem>{shownProblem}</Problem>}
      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </form>
  )
}
