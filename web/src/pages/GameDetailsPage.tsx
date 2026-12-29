import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { randomAvatar } from '@/avatar/randomAvatar'
import { rememberAvatar, rememberedAvatar } from '@/avatar/rememberedAvatar'
import { FigureField } from '@/components/FigureField'
import { GameCover } from '@/components/GameCover'
import { LevelBadge } from '@/components/LevelBadge'
import { LibraryLink } from '@/components/LibraryLink'
import { PlayAlongSwitch, usePlayAlong } from '@/components/PlayAlongSwitch'
import { Problem } from '@/components/Problem'
import { NumberSetting } from '@/components/settings/fields'
import { MusicSwitch } from '@/components/MusicSwitch'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Avatar, CatalogGame, SoloPlay } from '@/generated/messages'
import { FOOTER_LINK } from '@/lib/footerLink'
import { LIBRARY_ADDRESS } from '@/lib/libraryAddress'
import { randomNickname } from '@/lib/randomNickname'
import { rememberedNickname, rememberNickname } from '@/lib/rememberedNickname'
import { cn } from '@/lib/utils'
import { factsLine } from '@/rounds/presentation'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

const MOST_BOTS = 11
const USUAL_BOTS = 3

type StartQuickGame = (nickname: string, avatar: Avatar, bots: number | null) => void

type GameDetailsPageProps = {
  /** The id of the game in the address. */
  gameId: string
  /** Undefined until the server has answered. */
  games?: CatalogGame[]
  onShowCatalog: () => void
  onStart: StartQuickGame
  onStartWithoutPlaying: () => void
  onGo: (address: string) => void
  account?: SignedInPlayer
  problem?: string
  accountField?: ReactNode
  notice?: string
}

/** A game of the library: what it is, how it goes, and two ways to play it at once (issue 248). */
export function GameDetailsPage({
  gameId,
  games,
  onShowCatalog,
  onStart,
  onStartWithoutPlaying,
  onGo,
  account,
  problem,
  accountField,
  notice,
}: GameDetailsPageProps) {
  useEffect(onShowCatalog, [onShowCatalog])
  const game = games?.find(({ roundType }) => roundType.id === gameId)

  return (
    <Stage>
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        {accountField}
        <MusicSwitch />
      </div>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4 py-6 max-2xl:pt-16 md:max-w-6xl md:px-8">
        {notice && (
          <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
            {notice}
          </p>
        )}
        {game ? (
          <div className="flex flex-col gap-4 md:grid md:grid-cols-[3fr_2fr]">
            <AboutTheGame game={game} />
            <PlayNow
              game={game}
              onStart={onStart}
              onStartWithoutPlaying={onStartWithoutPlaying}
              account={account}
              problem={problem}
            />
          </div>
        ) : (
          <>
            {problem && <Problem>{problem}</Problem>}
            <p className="text-center">
              {games ? 'Dieses Spiel gibt es gerade nicht.' : 'Spiel wird geladen …'}
            </p>
          </>
        )}
        <footer className="flex justify-center gap-6">
          <LibraryLink href={LIBRARY_ADDRESS} onGo={onGo} className={FOOTER_LINK}>
            Alle Spiele
          </LibraryLink>
          <LibraryLink href="/" onGo={onGo} className={FOOTER_LINK}>
            Zur Startseite
          </LibraryLink>
        </footer>
      </main>
    </Stage>
  )
}

const PANEL = 'rounded-lg border bg-card p-5 text-card-foreground'

// On a phone the ways to play follow right after the description, and how it goes comes last.
function AboutTheGame({ game: { roundType } }: { game: CatalogGame }) {
  const blocks = ROUND_TYPE_BLOCKS[roundType.id]
  return (
    <div className="flex min-w-0 flex-col gap-4 max-md:contents">
      {/* The name has a line of its own until it fits beside the cover (issue 300). */}
      <section
        aria-label="Über das Spiel"
        className={cn(PANEL, 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 lg:gap-y-2')}
      >
        <h1 className="col-span-2 font-display text-3xl leading-none wrap-anywhere hyphens-auto md:text-4xl lg:col-span-1 lg:col-start-2">
          {roundType.name}
        </h1>
        <GameCover
          roundType={roundType.id}
          name={roundType.name}
          form="card"
          decorative
          className="w-28 shrink-0 self-start md:w-36 lg:col-start-1 lg:row-span-2 lg:row-start-1"
        />
        <div className="flex min-w-0 flex-col gap-2 lg:col-start-2">
          <LevelBadge level={roundType.level} />
          <p className="text-sm text-gold">{factsLine(roundType)}</p>
          <p>{roundType.description}</p>
        </div>
      </section>
      <section
        aria-labelledby="how-it-goes"
        className={cn(PANEL, 'flex flex-1 flex-col gap-3 max-md:order-last')}
      >
        <h2 id="how-it-goes" className="font-display text-xl">
          So geht’s
        </h2>
        <ol aria-labelledby="how-it-goes" className="list-inside list-decimal">
          {roundType.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {blocks && (
          <div className="announcement-clip">
            <blocks.ExampleClip />
          </div>
        )}
      </section>
    </div>
  )
}

type PlayNowProps = {
  game: CatalogGame
  onStart: StartQuickGame
  onStartWithoutPlaying: () => void
  account?: SignedInPlayer
  problem?: string
}

function PlayNow({ game, onStart, onStartWithoutPlaying, account, problem }: PlayNowProps) {
  const [playing, setPlaying] = usePlayAlong()
  // What the player changed here wins over the account, which may be resumed only later.
  const [ownNickname, setOwnNickname] = useState<string>()
  const [ownAvatar, setOwnAvatar] = useState<Avatar>()
  const [guest] = useState(() => ({
    nickname: rememberedNickname() ?? randomNickname(),
    avatar: rememberedAvatar() ?? randomAvatar(),
  }))
  const nickname = ownNickname ?? account?.nickname ?? guest.nickname
  const avatar = ownAvatar ?? account?.avatar ?? guest.avatar
  const [started, setStarted] = useState(false)
  // A second click would only be rejected; a problem gives the buttons back, also once it is dismissed.
  if (started && problem) setStarted(false)
  const starting = started && !problem

  function open() {
    if (playing) {
      start(null)
      return
    }
    setStarted(true)
    onStartWithoutPlaying()
  }

  function start(bots: number | null) {
    if (ownNickname !== undefined) {
      rememberNickname(ownNickname)
    }
    rememberAvatar(avatar)
    setStarted(true)
    onStart(nickname, avatar, bots)
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section aria-label="Du spielst als" className={cn(PANEL, 'flex flex-col gap-4')}>
        <PlayAlongSwitch playing={playing} onChange={setPlaying} />
        {playing && (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="nickname">Du spielst als</Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={(event) => setOwnNickname(event.target.value)}
                autoComplete="off"
              />
            </div>
            <FigureField avatar={avatar} team="RED" onChange={setOwnAvatar} />
          </>
        )}
        {problem && <Problem>{problem}</Problem>}
      </section>
      <section aria-labelledby="with-friends" className={cn(PANEL, 'flex flex-col gap-3')}>
        <h2 id="with-friends" className="font-display text-xl">
          Mit Freunden
        </h2>
        <p className="text-sm">
          {playing
            ? 'Du bekommst einen Link, den du verschicken kannst.'
            : 'Hier steht dann ein QR-Code, den alle mit dem Handy scannen.'}
        </p>
        <Button size="lg" disabled={starting} onClick={open}>
          Schnelles Spiel eröffnen
        </Button>
      </section>
      {playing && <AloneNow soloPlay={game.soloPlay} starting={starting} onStart={start} />}
    </div>
  )
}

const ALONE_PANEL = 'flex flex-1 flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground'

function AloneNow({
  soloPlay,
  starting,
  onStart,
}: {
  soloPlay: SoloPlay
  starting: boolean
  onStart: (bots: number) => void
}) {
  const [bots, setBots] = useState(USUAL_BOTS)
  const possible = Number.isInteger(bots) && bots >= 1 && bots <= MOST_BOTS

  function startWithBots(event: FormEvent) {
    event.preventDefault()
    onStart(bots)
  }

  if (soloPlay === 'AGAINST_BOTS') {
    return (
      <form aria-labelledby="with-bots" onSubmit={startWithBots} className={ALONE_PANEL}>
        <h2 id="with-bots" className="font-display text-xl">
          Allein mit Bots
        </h2>
        <NumberSetting
          id="bots"
          label="Anzahl Bots"
          min={1}
          max={MOST_BOTS}
          value={bots}
          onChange={setBots}
        />
        <Button type="submit" size="lg" variant="secondary" disabled={starting || !possible}>
          Mit Bots starten
        </Button>
      </form>
    )
  }
  return (
    <section aria-labelledby="alone" className={ALONE_PANEL}>
      <h2 id="alone" className="font-display text-xl">
        Allein
      </h2>
      {soloPlay === 'ALONE' ? (
        <>
          <p className="text-sm">
            Bots können dieses Spiel noch nicht. Du kannst es aber allein ausprobieren, ein Bot
            sitzt nur dabei.
          </p>
          <Button size="lg" variant="secondary" disabled={starting} onClick={() => onStart(1)}>
            Allein ausprobieren
          </Button>
        </>
      ) : (
        <p className="text-sm">
          Dieses Spiel braucht Mitspieler. Bots können es noch nicht spielen.
        </p>
      )}
    </section>
  )
}
