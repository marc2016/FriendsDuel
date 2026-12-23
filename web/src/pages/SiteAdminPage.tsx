import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type {
  AccountSummaryView,
  RoomPhase,
  RoomSummaryView,
  SiteSettingsView,
} from '@/generated/messages'

const STAGES: Record<RoomPhase, string> = {
  LOBBY: 'Lobby',
  VOTE: 'Abstimmung',
  ROUND: 'Runde läuft',
  ROUND_BREAK: 'Rundenpause',
  RESULT: 'Ergebnis',
}

const MOMENT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' })
const DAY = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short' })

function byOpening(one: RoomSummaryView, other: RoomSummaryView) {
  return one.openedAt - other.openedAt || one.code.localeCompare(other.code)
}

type AskedAbout = { account: string } | 'tmdbApiKeySave' | 'tmdbApiKeyRemoval' | 'languageModel'

type SiteAdminPageProps = {
  rooms?: RoomSummaryView[]
  overviewCurrent?: boolean
  problem?: string
  onSignIn: (secret: string) => void
  onCloseRoom: (code: string) => void
  accounts?: AccountSummaryView[]
  accountNotice?: string
  onShowAccounts: () => void
  onResetPassword: (username: string, newPassword: string) => void
  onDeleteAccount: (username: string) => void
  siteSettings?: SiteSettingsView
  onShowSiteSettings: () => void
  onSaveTmdbApiKey: (apiKey: string) => void
  onRemoveTmdbApiKey: () => void
  onSwitchTestRound: (enabled: boolean) => void
  onSwitchMusicQuiz: (enabled: boolean) => void
  onSaveLanguageModel: (url: string, model: string, apiKey: string) => void
  onRemoveLanguageModel: () => void
  onSwitchThinkingBots: (enabled: boolean) => void
}

export function SiteAdminPage({
  rooms,
  overviewCurrent = true,
  problem,
  onSignIn,
  onCloseRoom,
  accounts,
  accountNotice,
  onShowAccounts,
  onResetPassword,
  onDeleteAccount,
  siteSettings,
  onShowSiteSettings,
  onSaveTmdbApiKey,
  onRemoveTmdbApiKey,
  onSwitchTestRound,
  onSwitchMusicQuiz,
  onSaveLanguageModel,
  onRemoveLanguageModel,
  onSwitchThinkingBots,
}: SiteAdminPageProps) {
  const [askedAbout, setAskedAbout] = useState<AskedAbout>()
  const [answeredAccounts, setAnsweredAccounts] = useState(accounts)
  const [answeredSettings, setAnsweredSettings] = useState(siteSettings)
  const [overviewCurrentBefore, setOverviewCurrentBefore] = useState(overviewCurrent)
  const askedAboutTmdbApiKey = askedAbout === 'tmdbApiKeySave' || askedAbout === 'tmdbApiKeyRemoval'
  const askedAboutSettings = askedAboutTmdbApiKey || askedAbout === 'languageModel'
  // Accounts sent anew answer the question, so a later problem belongs to the rooms again.
  if (accounts !== answeredAccounts) {
    setAnsweredAccounts(accounts)
    if (typeof askedAbout === 'object') setAskedAbout(undefined)
  }
  // Settings sent anew answer the question about the key.
  if (siteSettings !== answeredSettings) {
    setAnsweredSettings(siteSettings)
    if (askedAboutSettings) setAskedAbout(undefined)
  }
  // A lost connection never answers the question about the key.
  if (overviewCurrent !== overviewCurrentBefore) {
    setOverviewCurrentBefore(overviewCurrent)
    if (!overviewCurrent && askedAboutSettings && problem === undefined) setAskedAbout(undefined)
  }
  const askedAboutAccount = typeof askedAbout === 'object' ? askedAbout.account : undefined

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <Logo shape="compact" className="text-4xl" />
        <h1 className="font-display text-2xl tracking-wide uppercase">Admin-Bereich</h1>
      </header>
      {rooms ? (
        <>
          <Overview
            rooms={rooms}
            overviewCurrent={overviewCurrent}
            problem={askedAbout === undefined ? problem : undefined}
            onCloseRoom={(code) => {
              setAskedAbout(undefined)
              onCloseRoom(code)
            }}
          />
          <Accounts
            accounts={accounts}
            overviewCurrent={overviewCurrent}
            notice={accountNotice}
            askedAboutAccount={askedAboutAccount}
            problem={problem}
            onShowAccounts={onShowAccounts}
            onResetPassword={(username, newPassword) => {
              setAskedAbout({ account: username })
              onResetPassword(username, newPassword)
            }}
            onDeleteAccount={(username) => {
              setAskedAbout({ account: username })
              onDeleteAccount(username)
            }}
          />
          <Settings
            siteSettings={siteSettings}
            overviewCurrent={overviewCurrent}
            onShowSiteSettings={onShowSiteSettings}
            checkingTmdbApiKey={askedAbout === 'tmdbApiKeySave' && problem === undefined}
            problem={askedAboutTmdbApiKey ? problem : undefined}
            onSaveTmdbApiKey={(apiKey) => {
              setAskedAbout('tmdbApiKeySave')
              onSaveTmdbApiKey(apiKey)
            }}
            onRemoveTmdbApiKey={() => {
              setAskedAbout('tmdbApiKeyRemoval')
              onRemoveTmdbApiKey()
            }}
            onSwitchTestRound={onSwitchTestRound}
            onSwitchMusicQuiz={onSwitchMusicQuiz}
            languageModelProblem={askedAbout === 'languageModel' ? problem : undefined}
            onSaveLanguageModel={(url, model, apiKey) => {
              setAskedAbout('languageModel')
              onSaveLanguageModel(url, model, apiKey)
            }}
            onRemoveLanguageModel={() => {
              setAskedAbout('languageModel')
              onRemoveLanguageModel()
            }}
            onSwitchThinkingBots={onSwitchThinkingBots}
          />
        </>
      ) : (
        <SignIn problem={problem} onSignIn={onSignIn} />
      )}
    </main>
  )
}

function SignIn({ problem, onSignIn }: Pick<SiteAdminPageProps, 'problem' | 'onSignIn'>) {
  const [secret, setSecret] = useState('')

  function signIn(event: FormEvent) {
    event.preventDefault()
    onSignIn(secret)
  }

  return (
    <form
      aria-label="Anmeldung"
      onSubmit={signIn}
      className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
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
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}

function Overview({
  rooms,
  overviewCurrent,
  problem,
  onCloseRoom,
}: Pick<SiteAdminPageProps, 'overviewCurrent' | 'problem' | 'onCloseRoom'> & {
  rooms: RoomSummaryView[]
}) {
  return (
    <section aria-labelledby="rooms" className="flex flex-col gap-4">
      <h2 id="rooms" className="font-display text-xl tracking-wide uppercase">
        Räume
      </h2>
      {!overviewCurrent && (
        <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
          Keine Verbindung zum Server. Die Übersicht ist nicht aktuell.
        </p>
      )}
      {problem && <Problem>{problem}</Problem>}
      {rooms.length === 0 && <p className="text-muted-foreground">Gerade gibt es keine Räume.</p>}
      {[...rooms].sort(byOpening).map((room) => (
        <RoomCard key={room.code} room={room} onClose={() => onCloseRoom(room.code)} />
      ))}
    </section>
  )
}

function RoomCard({ room, onClose }: { room: RoomSummaryView; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const questionId = useId()

  return (
    <section
      aria-label={`Raum ${room.code}`}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="font-display text-3xl tracking-widest text-gold">{room.code}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <Detail term="Stand">{STAGES[room.phase]}</Detail>
        <Detail term="Spieler">{room.players}</Detail>
        <Detail term="Verbunden">{room.connectedPlayers}</Detail>
        <Detail term="Eröffnet">{MOMENT.format(room.openedAt)}</Detail>
        <Detail term="Letzte Aktivität">{MOMENT.format(room.lastActivityAt)}</Detail>
      </dl>
      {confirming ? (
        <div role="alertdialog" aria-labelledby={questionId} className="flex flex-col gap-3">
          <p id={questionId}>
            Raum {room.code} wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der
            Startseite.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" onClick={onClose}>
              Ja, schließen
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Abbrechen
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Schließen
        </Button>
      )}
    </section>
  )
}

function Accounts({
  accounts,
  overviewCurrent,
  notice,
  askedAboutAccount,
  problem,
  onShowAccounts,
  onResetPassword,
  onDeleteAccount,
}: Pick<
  SiteAdminPageProps,
  | 'accounts'
  | 'overviewCurrent'
  | 'problem'
  | 'onShowAccounts'
  | 'onResetPassword'
  | 'onDeleteAccount'
> & { notice?: string; askedAboutAccount?: string }) {
  useEffect(() => {
    if (overviewCurrent) onShowAccounts()
  }, [overviewCurrent, onShowAccounts])

  return (
    <section aria-labelledby="accounts" className="flex flex-col gap-4">
      <h2 id="accounts" className="font-display text-xl tracking-wide uppercase">
        Konten
      </h2>
      {notice && (
        <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
          {notice}
        </p>
      )}
      {accounts?.length === 0 && (
        <p className="text-muted-foreground">Es gibt noch keine Konten.</p>
      )}
      {accounts?.map((account) => (
        <AccountCard
          key={account.username}
          account={account}
          problem={askedAboutAccount === account.username ? problem : undefined}
          onResetPassword={(newPassword) => onResetPassword(account.username, newPassword)}
          onDelete={() => onDeleteAccount(account.username)}
        />
      ))}
    </section>
  )
}

function AccountCard({
  account,
  problem,
  onResetPassword,
  onDelete,
}: {
  account: AccountSummaryView
  problem?: string
  onResetPassword: (newPassword: string) => void
  onDelete: () => void
}) {
  const [asking, setAsking] = useState<'nothing' | 'newPassword' | 'deletion'>('nothing')
  const [accountAskedAbout, setAccountAskedAbout] = useState(account)
  const questionId = useId()

  // A new overview from the server answers what was asked about the account.
  if (account !== accountAskedAbout) {
    setAccountAskedAbout(account)
    setAsking('nothing')
  }

  return (
    <section
      aria-label={`Konto ${account.username}`}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="min-w-0 font-display text-2xl break-words">{account.username}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <Detail term="Spitzname">{account.nickname}</Detail>
        <Detail term="Registriert">{DAY.format(account.registeredAt)}</Detail>
        <Detail term="Abende">{account.evenings}</Detail>
      </dl>
      {problem && <Problem>{problem}</Problem>}
      {asking === 'newPassword' && (
        <PasswordReset onReset={onResetPassword} onCancel={() => setAsking('nothing')} />
      )}
      {asking === 'deletion' && (
        <div role="alertdialog" aria-labelledby={questionId} className="flex flex-col gap-3">
          <p id={questionId}>
            Konto {account.username} wirklich löschen? Anmeldung, Spitzname, Figur, Zahlen und
            Verlauf sind dann weg, und alle Geräte des Kontos werden abgemeldet.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" onClick={onDelete}>
              Ja, löschen
            </Button>
            <Button variant="secondary" onClick={() => setAsking('nothing')}>
              Abbrechen
            </Button>
          </div>
        </div>
      )}
      {asking === 'nothing' && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setAsking('newPassword')}>
            Passwort zurücksetzen
          </Button>
          <Button variant="danger" onClick={() => setAsking('deletion')}>
            Löschen
          </Button>
        </div>
      )}
    </section>
  )
}

function PasswordReset({
  onReset,
  onCancel,
}: {
  onReset: (newPassword: string) => void
  onCancel: () => void
}) {
  const [newPassword, setNewPassword] = useState('')
  const passwordId = useId()

  function reset(event: FormEvent) {
    event.preventDefault()
    onReset(newPassword)
  }

  return (
    <form aria-label="Passwort zurücksetzen" onSubmit={reset} className="flex flex-col gap-3">
      <Label htmlFor={passwordId}>Neues Passwort</Label>
      <Input
        id={passwordId}
        type="password"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        autoComplete="new-password"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Festlegen</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Abbrechen
        </Button>
      </div>
    </form>
  )
}

function Settings({
  siteSettings,
  overviewCurrent,
  checkingTmdbApiKey,
  problem,
  onShowSiteSettings,
  onSaveTmdbApiKey,
  onRemoveTmdbApiKey,
  onSwitchTestRound,
  onSwitchMusicQuiz,
  languageModelProblem,
  onSaveLanguageModel,
  onRemoveLanguageModel,
  onSwitchThinkingBots,
}: Pick<
  SiteAdminPageProps,
  | 'siteSettings'
  | 'problem'
  | 'onShowSiteSettings'
  | 'onSaveTmdbApiKey'
  | 'onRemoveTmdbApiKey'
  | 'onSwitchTestRound'
  | 'onSwitchMusicQuiz'
  | 'onSaveLanguageModel'
  | 'onRemoveLanguageModel'
  | 'onSwitchThinkingBots'
> & {
  overviewCurrent: boolean
  checkingTmdbApiKey: boolean
  languageModelProblem?: string
}) {
  const testRoundId = useId()
  const musicQuizId = useId()
  const thinkingBotsId = useId()
  useEffect(() => {
    if (overviewCurrent) onShowSiteSettings()
  }, [overviewCurrent, onShowSiteSettings])

  return (
    <section aria-labelledby="settings" className="flex flex-col gap-4">
      <h2 id="settings" className="font-display text-xl tracking-wide uppercase">
        Einstellungen
      </h2>
      {siteSettings && (
        <TmdbApiKey
          siteSettings={siteSettings}
          connected={overviewCurrent}
          checking={checkingTmdbApiKey}
          problem={problem}
          onSave={onSaveTmdbApiKey}
          onRemove={onRemoveTmdbApiKey}
        />
      )}
      {siteSettings && (
        <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex min-w-0 flex-col gap-1">
            <p id={testRoundId} className="font-semibold">
              Testrunde
            </p>
            <p className="text-sm text-muted-foreground">
              Nur zur Prüfung der Plattform. Eingeschaltet steht sie in jedem Raum zur Auswahl.
            </p>
          </div>
          <Button
            role="switch"
            aria-checked={siteSettings.testRoundEnabled}
            aria-labelledby={testRoundId}
            variant="secondary"
            onClick={() => onSwitchTestRound(!siteSettings.testRoundEnabled)}
          >
            {siteSettings.testRoundEnabled ? 'An' : 'Aus'}
          </Button>
        </div>
      )}
      {siteSettings && (
        <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex min-w-0 flex-col gap-1">
            <p id={musicQuizId} className="font-semibold">
              Musikquiz
            </p>
            <p className="text-sm text-muted-foreground">
              Spielt 30-Sekunden-Hörproben von Deezer ab, gedacht für den privaten Spieleabend. Lies
              vor dem Einschalten die{' '}
              <a
                className="underline"
                href="https://developers.deezer.com/guidelines"
                target="_blank"
                rel="noreferrer"
              >
                Bedingungen von Deezer
              </a>{' '}
              und die{' '}
              <a
                className="underline"
                href="https://support.deezer.com/hc/en-gb/articles/360011538897-Deezer-FAQs-For-Developers"
                target="_blank"
                rel="noreferrer"
              >
                Entwickler-FAQ
              </a>
              . Eingeschaltet steht es in jedem Raum zur Auswahl.
            </p>
          </div>
          <Button
            role="switch"
            aria-checked={siteSettings.musicQuizEnabled}
            aria-labelledby={musicQuizId}
            variant="secondary"
            onClick={() => onSwitchMusicQuiz(!siteSettings.musicQuizEnabled)}
          >
            {siteSettings.musicQuizEnabled ? 'An' : 'Aus'}
          </Button>
        </div>
      )}
      {siteSettings && (
        <LanguageModelForm
          siteSettings={siteSettings}
          connected={overviewCurrent}
          problem={languageModelProblem}
          onSave={onSaveLanguageModel}
          onRemove={onRemoveLanguageModel}
        />
      )}
      {siteSettings && (
        <div className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex min-w-0 flex-col gap-1">
            <p id={thinkingBotsId} className="font-semibold">
              KI-Bots
            </p>
            <p className="text-sm text-muted-foreground">
              {siteSettings.languageModelUrl
                ? 'Eingeschaltet können Raum-Admins Bots mit Sprachmodell dazuholen: Quiz-Ass, Spaßvogel und Bluffer.'
                : 'Richte zuerst ein Sprachmodell ein.'}
            </p>
          </div>
          <Button
            role="switch"
            aria-checked={siteSettings.thinkingBotsEnabled}
            aria-labelledby={thinkingBotsId}
            variant="secondary"
            disabled={!siteSettings.languageModelUrl && !siteSettings.thinkingBotsEnabled}
            onClick={() => onSwitchThinkingBots(!siteSettings.thinkingBotsEnabled)}
          >
            {siteSettings.thinkingBotsEnabled ? 'An' : 'Aus'}
          </Button>
        </div>
      )}
    </section>
  )
}

function TmdbApiKey({
  siteSettings,
  connected,
  checking,
  problem,
  onSave,
  onRemove,
}: {
  siteSettings: SiteSettingsView
  connected: boolean
  checking: boolean
  problem?: string
  onSave: (apiKey: string) => void
  onRemove: () => void
}) {
  const [apiKey, setApiKey] = useState('')
  const keyId = useId()

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(apiKey)
    setApiKey('')
  }

  return (
    <form
      aria-label="TMDB-Schlüssel"
      onSubmit={save}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <Label htmlFor={keyId} className="font-semibold">
        TMDB-API-Schlüssel
      </Label>
      <p className="text-sm text-muted-foreground">
        {siteSettings.tmdbApiKeySet
          ? 'TMDB-Schlüssel eingerichtet'
          : 'Kein TMDB-Schlüssel eingerichtet'}
      </p>
      <Input
        id={keyId}
        type="password"
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        autoComplete="off"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={checking || !connected}>
          Speichern
        </Button>
        {siteSettings.tmdbApiKeySet && (
          <Button type="button" variant="danger" disabled={!connected} onClick={onRemove}>
            Entfernen
          </Button>
        )}
      </div>
      {checking && (
        <p role="status" className="text-sm text-muted-foreground">
          TMDB prüft den Schlüssel …
        </p>
      )}
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}

// Any endpoint that speaks the OpenAI chat completions API: a hosted service or one on the
// server's own network. The key is never sent back; an empty field keeps the saved one.
function LanguageModelForm({
  siteSettings,
  connected,
  problem,
  onSave,
  onRemove,
}: {
  siteSettings: SiteSettingsView
  connected: boolean
  problem?: string
  onSave: (url: string, model: string, apiKey: string) => void
  onRemove: () => void
}) {
  const [url, setUrl] = useState(siteSettings.languageModelUrl ?? '')
  const [model, setModel] = useState(siteSettings.languageModelName ?? '')
  const [apiKey, setApiKey] = useState('')
  const urlId = useId()
  const modelId = useId()
  const keyId = useId()

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(url.trim(), model.trim(), apiKey)
    setApiKey('')
  }

  return (
    <form
      aria-label="Sprachmodell"
      onSubmit={save}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="font-semibold">Sprachmodell für KI-Bots</p>
      <p className="text-sm text-muted-foreground">
        {siteSettings.languageModelUrl
          ? `Eingerichtet: ${siteSettings.languageModelName} bei ${siteSettings.languageModelUrl}`
          : 'Kein Sprachmodell eingerichtet. Jeder Dienst mit OpenAI-kompatibler Schnittstelle passt, auch ein eigener wie Ollama.'}
      </p>
      <Label htmlFor={urlId}>Adresse</Label>
      <Input
        id={urlId}
        type="url"
        placeholder="https://api.openai.com/v1"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        autoComplete="off"
      />
      <Label htmlFor={modelId}>Modell</Label>
      <Input
        id={modelId}
        placeholder="gpt-4o-mini"
        value={model}
        onChange={(event) => setModel(event.target.value)}
        autoComplete="off"
      />
      <Label htmlFor={keyId}>API-Schlüssel</Label>
      <Input
        id={keyId}
        type="password"
        placeholder={siteSettings.languageModelKeySet ? 'bleibt, wenn leer' : 'optional'}
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        autoComplete="off"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" aria-label="Sprachmodell speichern" disabled={!connected}>
          Speichern
        </Button>
        {siteSettings.languageModelUrl && (
          <Button
            type="button"
            variant="danger"
            aria-label="Sprachmodell entfernen"
            disabled={!connected}
            onClick={onRemove}
          >
            Entfernen
          </Button>
        )}
      </div>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-semibold tabular-nums">{children}</dd>
    </>
  )
}
