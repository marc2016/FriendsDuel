import { useEffect, useState, type FormEvent } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { AvatarBuilder } from '@/avatar/AvatarBuilder'
import { randomAvatar } from '@/avatar/randomAvatar'
import { AccountForm } from '@/components/AccountForm'
import { Problem } from '@/components/Problem'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FOOTER_LINK } from '@/lib/footerLink'
import type { Avatar, Outcome, PastEveningView, ProfileView } from '@/generated/messages'

type ProfilePageProps = {
  onShowProfile: () => void
  onSaveProfile: (nickname: string, avatar: Avatar) => void
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  account?: SignedInPlayer
  profile?: ProfileView
  problem?: string
}

export function ProfilePage({
  onShowProfile,
  onSaveProfile,
  onRegister,
  onSignIn,
  account,
  profile,
  problem,
}: ProfilePageProps) {
  const signedInAs = account?.username

  useEffect(() => {
    if (signedInAs) {
      onShowProfile()
    }
  }, [signedInAs, onShowProfile])

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8">
        <h1 className="text-center font-display text-5xl tracking-wide uppercase">Profil</h1>
        {account ? (
          profile && (
            <>
              <ProfileForm
                key={JSON.stringify([profile.nickname, profile.avatar])}
                profile={profile}
                onSave={onSaveProfile}
                problem={problem}
              />
              <Evenings profile={profile} />
              {profile.history.length > 0 && <History evenings={profile.history} />}
            </>
          )
        ) : (
          <>
            <p className="text-muted-foreground">
              Melde dich an oder registriere dich, um dein Profil zu sehen.
            </p>
            <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
          </>
        )}
        <footer className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {account && (
            <a href="/bestenliste" className={FOOTER_LINK}>
              Zur Bestenliste
            </a>
          )}
          <a href="/" className={FOOTER_LINK}>
            Zur Startseite
          </a>
        </footer>
      </main>
    </Stage>
  )
}

function ProfileForm({
  profile,
  onSave,
  problem,
}: {
  profile: ProfileView
  onSave: (nickname: string, avatar: Avatar) => void
  problem?: string
}) {
  const [nickname, setNickname] = useState(profile.nickname)
  const [avatar, setAvatar] = useState(() => profile.avatar ?? randomAvatar())

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(nickname, avatar)
  }

  return (
    <form
      aria-label="Profil"
      onSubmit={save}
      className="flex flex-col gap-6 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <p className="min-w-0 break-words text-muted-foreground">
        Benutzername zum Anmelden: {profile.username}
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-nickname">Spitzname</Label>
        <Input
          id="profile-nickname"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          autoComplete="off"
        />
      </div>
      <AvatarBuilder avatar={avatar} onChange={setAvatar} />
      {problem && <Problem>{problem}</Problem>}
      <Button type="submit" size="lg">
        Speichern
      </Button>
    </form>
  )
}

function Evenings({ profile }: { profile: ProfileView }) {
  return (
    <section
      aria-label="Abende"
      className="flex flex-col gap-4 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <h2 className="font-display text-2xl tracking-wide uppercase">Abende</h2>
      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat value={String(profile.played)} label="gespielt" />
        <Stat value={String(profile.won)} label="gewonnen" />
        {profile.winRate !== null && <Stat value={`${profile.winRate} %`} label="Siegquote" />}
      </div>
      {profile.winRate === null && (
        <p className="text-muted-foreground">Noch kein Abend gezählt.</p>
      )}
    </section>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <p className="flex flex-col">
      <span className="font-display text-3xl">{value}</span>{' '}
      <span className="text-sm text-muted-foreground">{label}</span>
    </p>
  )
}

const DAY = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })

const OUTCOMES: Record<Outcome, string> = {
  WON: 'gewonnen',
  LOST: 'verloren',
  DRAW: 'unentschieden',
}

function History({ evenings }: { evenings: PastEveningView[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-2xl tracking-wide uppercase">Verlauf</h2>
      <ol aria-label="Verlauf" className="flex flex-col gap-3">
        {evenings.map((evening) => (
          <li
            key={evening.evening}
            className="flex flex-col gap-2 rounded-lg border bg-card p-5 text-card-foreground"
          >
            <p className="flex flex-wrap justify-between gap-x-3">
              <span>{DAY.format(evening.finishedAt)}</span>
              <span className="font-semibold">{OUTCOMES[evening.outcome]}</span>
            </p>
            <p className="text-muted-foreground">
              Team {evening.teams.find((team) => team.team === evening.ownTeam)?.name}
            </p>
            <p className="font-display text-2xl">
              {evening.teams.map((team) => team.score).join(' : ')}
            </p>
            {evening.teams.map((team) => (
              <p key={team.team} className="min-w-0 break-words">
                {team.name}: {team.nicknames.join(', ')}
              </p>
            ))}
          </li>
        ))}
      </ol>
    </section>
  )
}
