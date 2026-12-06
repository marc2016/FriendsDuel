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
import type { Avatar, ProfileView } from '@/generated/messages'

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
            <ProfileForm
              key={JSON.stringify(profile)}
              profile={profile}
              onSave={onSaveProfile}
              problem={problem}
            />
          )
        ) : (
          <>
            <p className="text-muted-foreground">
              Melde dich an oder registriere dich, um dein Profil zu sehen.
            </p>
            <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
          </>
        )}
        <footer className="text-center">
          <a
            href="/"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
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
