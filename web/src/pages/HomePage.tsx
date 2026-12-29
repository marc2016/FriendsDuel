import { useState, type FormEvent } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { AccountForm } from '@/components/AccountForm'
import { LibraryLink } from '@/components/LibraryLink'
import { Logo } from '@/components/Logo'
import { CrtFilterSetting } from '@/components/settings/CrtFilterSetting'
import { OwnLookSetting } from '@/components/settings/OwnLookSetting'
import { OwnRooms, type OwnRoomsControls } from '@/components/OwnRooms'
import { showsOwnRooms } from '@/lib/ownRooms'
import { Problem } from '@/components/Problem'
import { SeatForm } from '@/components/SeatForm'
import { MusicSwitch } from '@/components/MusicSwitch'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Avatar, Team } from '@/generated/messages'
import { LIBRARY_ADDRESS } from '@/lib/libraryAddress'
import { cn } from '@/lib/utils'

type HomePageProps = OwnRoomsControls & {
  onOpenRoom: (nickname: string, team: Team, avatar: Avatar) => void
  onOpenRoomWithoutPlaying: () => void
  onFindRoom: (code: string) => void
  onRegister: (username: string, password: string) => void
  onSignIn: (username: string, password: string) => void
  onSignOut: () => void
  /** Goes to another address of the app. */
  onGo: (address: string) => void
  account?: SignedInPlayer
  problem?: string
  notice?: string
}

export function HomePage({
  onOpenRoom,
  onOpenRoomWithoutPlaying,
  onFindRoom,
  onRegister,
  onSignIn,
  onSignOut,
  onGo,
  ownRooms,
  onShowOwnRooms,
  onEnterRoom,
  onCloseRoom,
  account,
  problem,
  notice,
}: HomePageProps) {
  const [code, setCode] = useState('')
  const [lastAttempt, setLastAttempt] = useState<'findRoom' | 'openRoom' | 'account' | 'ownRooms'>(
    'findRoom',
  )
  const [missingCode, setMissingCode] = useState(false)

  const roomProblem = lastAttempt === 'ownRooms' ? problem : undefined
  const showsRooms = account !== undefined && showsOwnRooms(ownRooms, roomProblem)

  function findRoom(event: FormEvent) {
    event.preventDefault()
    setLastAttempt('findRoom')
    if (code.trim() === '') {
      setMissingCode(true)
      return
    }
    setMissingCode(false)
    onFindRoom(code)
  }

  function openRoom(nickname: string, team: Team, avatar: Avatar) {
    setLastAttempt('openRoom')
    setMissingCode(false)
    onOpenRoom(nickname, team, avatar)
  }

  return (
    <Stage>
      <MusicSwitch className="absolute top-3 right-3 z-10 low-window:max-xl:right-auto low-window:max-xl:left-3" />
      {/* Every screen but a phone: the logo on top, below it code and account on the left and a new
          room on the right, all of it without scrolling (issue 178). Both columns start and end on
          the same line (issue 208). */}
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-8 md:max-w-5xl md:gap-4 md:py-4 low-window:md:py-3">
        {/* A window too low for everything below each other has the logo beside the library. */}
        <div className="contents low-window:md:grid low-window:md:grid-cols-2 low-window:md:items-center low-window:md:gap-x-10">
          <header className="flex flex-col items-center gap-3 text-center md:gap-1">
            <h1 className="flex justify-center">
              <Logo className="text-7xl sm:text-8xl md:text-7xl" />
            </h1>
            <p className="stage-caption text-muted-foreground">
              Zwei Teams, ein Abend, ein Sieger.
            </p>
          </header>
          <section
            aria-labelledby="library"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border bg-card p-5 text-card-foreground md:py-3"
          >
            <div className="flex min-w-0 flex-1 basis-60 flex-col">
              <h2 id="library" className="font-display text-xl">
                Schnell ein Spiel starten
              </h2>
              <p className="text-sm">Alle Spiele ansehen, mit Freunden oder mit Bots loslegen.</p>
            </div>
            <Button asChild size="lg" className="max-md:w-full">
              <LibraryLink href={LIBRARY_ADDRESS} onGo={onGo}>
                Spielebibliothek
              </LibraryLink>
            </Button>
          </section>
        </div>
        {notice && (
          <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
            {notice}
          </p>
        )}
        {/* The own rooms take the height the other column leaves them, and scroll within it. */}
        <div
          className={cn(
            'contents md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-4',
            showsRooms ? 'md:grid-rows-[minmax(8.5rem,1fr)_auto_auto]' : 'md:grid-rows-[auto_1fr]',
          )}
        >
          {account && (
            <OwnRooms
              account={account}
              ownRooms={ownRooms}
              onShowOwnRooms={onShowOwnRooms}
              onEnterRoom={(code) => {
                setLastAttempt('ownRooms')
                setMissingCode(false)
                onEnterRoom(code)
              }}
              onCloseRoom={(code) => {
                setLastAttempt('ownRooms')
                setMissingCode(false)
                onCloseRoom(code)
              }}
              problem={roomProblem}
              className="md:h-0 md:min-h-full"
            />
          )}
          <form
            aria-label="Mit Code beitreten"
            onSubmit={findRoom}
            className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground md:col-start-1"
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
            {missingCode ? (
              <Problem>Bitte gib einen Raum-Code ein.</Problem>
            ) : (
              problem && lastAttempt === 'findRoom' && <Problem>{problem}</Problem>
            )}
          </form>
          <div
            className={`md:col-start-2 md:row-start-1 md:grid ${showsRooms ? 'md:row-span-3' : 'md:row-span-2'}`}
          >
            <SeatForm
              submitLabel="Raum eröffnen"
              onSubmit={openRoom}
              onSubmitWithoutPlaying={() => {
                setLastAttempt('openRoom')
                setMissingCode(false)
                onOpenRoomWithoutPlaying()
              }}
              account={account}
              problem={lastAttempt === 'openRoom' ? problem : undefined}
            />
          </div>
          <div className="md:col-start-1 md:grid">
            {account ? (
              <SignedInAccount account={account} onSignOut={onSignOut} />
            ) : (
              <AccountForm
                onRegister={(username, password) => {
                  setLastAttempt('account')
                  setMissingCode(false)
                  onRegister(username, password)
                }}
                onSignIn={(username, password) => {
                  setLastAttempt('account')
                  setMissingCode(false)
                  onSignIn(username, password)
                }}
                problem={lastAttempt === 'account' ? problem : undefined}
              />
            )}
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border bg-card px-5 py-2 text-card-foreground low-window:md:py-0">
          <OwnLookSetting withHint={false} />
          <CrtFilterSetting withHint={false} />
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
      className="flex flex-wrap content-center items-center justify-between gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <p className="min-w-0 break-words">Angemeldet als {account.nickname}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="secondary">
          <a href="/profil">Profil</a>
        </Button>
        <Button asChild variant="secondary">
          <a href="/bestenliste">Bestenliste</a>
        </Button>
        <Button type="button" variant="secondary" onClick={onSignOut}>
          Abmelden
        </Button>
      </div>
    </section>
  )
}
