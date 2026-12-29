import { useEffect, useId, useState, type FormEvent } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { randomAvatar } from '@/avatar/randomAvatar'
import { AccountForm } from '@/components/AccountForm'
import { OwnRooms, type OwnRoomsControls } from '@/components/OwnRooms'
import { FigureField } from '@/components/FigureField'
import { Problem } from '@/components/Problem'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FOOTER_LINK } from '@/lib/footerLink'
import type { Avatar, Outcome, PastEveningView, ProfileView } from '@/generated/messages'

type ProfilePageProps = OwnRoomsControls & {
  onShowProfile: () => void
  onSaveProfile: (nickname: string, avatar: Avatar) => void
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  onChangePassword: (currentPassword: string, newPassword: string) => void
  onDeleteOwnAccount: (password: string) => void
  account?: SignedInPlayer
  profile?: ProfileView
  problem?: string
  notice?: string
}

export function ProfilePage({
  onShowProfile,
  onSaveProfile,
  onRegister,
  onSignIn,
  onChangePassword,
  onDeleteOwnAccount,
  ownRooms,
  onShowOwnRooms,
  onEnterRoom,
  onCloseRoom,
  account,
  profile,
  problem,
  notice,
}: ProfilePageProps) {
  const signedInAs = account?.username
  const [lastAsked, setLastAsked] = useState<'profile' | 'password' | 'deletion' | 'rooms'>(
    'profile',
  )

  useEffect(() => {
    if (signedInAs) {
      onShowProfile()
    }
  }, [signedInAs, onShowProfile])

  return (
    <Stage>
      {/* Signed in, every screen but a phone shows the profile in two columns (issue 178). */}
      <main
        className={`mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8 ${account ? 'md:grid md:max-w-5xl md:grid-cols-2 md:content-start md:gap-x-10 md:gap-y-6 md:py-6' : ''}`}
      >
        <h1 className="text-center font-display text-5xl tracking-wide uppercase md:col-span-2">
          Profil
        </h1>
        {notice && (
          <p
            role="status"
            className="rounded-lg border bg-card p-4 text-card-foreground md:col-span-2"
          >
            {notice}
          </p>
        )}
        {account ? (
          profile && (
            <>
              <div className="flex flex-col gap-8 md:gap-6">
                <ProfileForm
                  key={JSON.stringify([profile.nickname, profile.avatar])}
                  profile={profile}
                  onSave={(nickname, avatar) => {
                    setLastAsked('profile')
                    onSaveProfile(nickname, avatar)
                  }}
                  problem={lastAsked === 'profile' ? problem : undefined}
                />
                <PasswordForm
                  onChange={(currentPassword, newPassword) => {
                    setLastAsked('password')
                    onChangePassword(currentPassword, newPassword)
                  }}
                  problem={lastAsked === 'password' ? problem : undefined}
                />
              </div>
              <div className="flex flex-col gap-8 md:gap-6">
                <OwnRooms
                  account={account}
                  ownRooms={ownRooms}
                  onShowOwnRooms={onShowOwnRooms}
                  onEnterRoom={(code) => {
                    setLastAsked('rooms')
                    onEnterRoom(code)
                  }}
                  onCloseRoom={(code) => {
                    setLastAsked('rooms')
                    onCloseRoom(code)
                  }}
                  problem={lastAsked === 'rooms' ? problem : undefined}
                  shownWithoutRooms
                />
                <Evenings profile={profile} />
                {profile.history.length > 0 && <History evenings={profile.history} />}
                <OwnAccountDeletion
                  onDelete={(password) => {
                    setLastAsked('deletion')
                    onDeleteOwnAccount(password)
                  }}
                  problem={lastAsked === 'deletion' ? problem : undefined}
                />
              </div>
            </>
          )
        ) : (
          <>
            <p className="stage-caption text-muted-foreground">
              Melde dich an oder registriere dich, um dein Profil zu sehen.
            </p>
            <AccountForm onRegister={onRegister} onSignIn={onSignIn} problem={problem} />
          </>
        )}
        <footer className="flex flex-wrap justify-center gap-x-6 gap-y-2 md:col-span-2">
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
      <FigureField avatar={avatar} onChange={setAvatar} />
      {problem && <Problem>{problem}</Problem>}
      <Button type="submit" size="lg">
        Speichern
      </Button>
    </form>
  )
}

function PasswordForm({
  onChange,
  problem,
}: {
  onChange: (currentPassword: string, newPassword: string) => void
  problem?: string
}) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  function change(event: FormEvent) {
    event.preventDefault()
    onChange(currentPassword, newPassword)
  }

  return (
    <form
      aria-label="Passwort ändern"
      onSubmit={change}
      className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <h2 className="font-display text-2xl tracking-wide uppercase">Passwort ändern</h2>
      <Label htmlFor="current-password">Bisheriges Passwort</Label>
      <Input
        id="current-password"
        type="password"
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
        autoComplete="current-password"
      />
      <Label htmlFor="new-password">Neues Passwort</Label>
      <Input
        id="new-password"
        type="password"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        autoComplete="new-password"
      />
      {problem && <Problem>{problem}</Problem>}
      <Button type="submit" variant="secondary" size="lg">
        Passwort ändern
      </Button>
    </form>
  )
}

function OwnAccountDeletion({
  onDelete,
  problem,
}: {
  onDelete: (password: string) => void
  problem?: string
}) {
  const [confirming, setConfirming] = useState(false)
  const [password, setPassword] = useState('')
  const questionId = useId()

  function confirm(event: FormEvent) {
    event.preventDefault()
    onDelete(password)
  }

  return (
    <section
      aria-label="Konto löschen"
      className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <h2 className="font-display text-2xl tracking-wide uppercase">Konto löschen</h2>
      {confirming ? (
        <form
          role="alertdialog"
          aria-labelledby={questionId}
          onSubmit={confirm}
          className="flex flex-col gap-3"
        >
          <p id={questionId}>
            Konto wirklich löschen? Deine Anmeldung, dein Spitzname, deine Figur, deine Zahlen und
            dein Verlauf sind dann weg, und alle Geräte werden abgemeldet.
          </p>
          <Label htmlFor="deletion-password">Passwort zur Bestätigung</Label>
          <Input
            id="deletion-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
          {problem && <Problem>{problem}</Problem>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="danger">
              Endgültig löschen
            </Button>
            <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
              Abbrechen
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Konto löschen
        </Button>
      )}
    </section>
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
