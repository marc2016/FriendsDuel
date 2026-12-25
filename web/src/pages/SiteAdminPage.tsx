import { useEffect, useState } from 'react'
import { Logo } from '@/components/Logo'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type {
  AccountSummaryView,
  AdminLogEntryView,
  ReportsView,
  RoomSummaryView,
  ServerStatusView,
  SiteSettingsView,
  UsageStatisticsView,
} from '@/generated/messages'
import type { ContentAddress, ContentDesk } from '@/connection/useContentDesk'
import { cn } from '@/lib/utils'
import { Accounts, type AccountControls } from '@/pages/siteAdmin/Accounts'
import { AdminLog } from '@/pages/siteAdmin/AdminLog'
import { Contents } from '@/pages/siteAdmin/Contents'
import { Games, type GameControls } from '@/pages/siteAdmin/Games'
import { Overview, type RoomControls } from '@/pages/siteAdmin/Overview'
import { Notice } from '@/pages/siteAdmin/parts'
import { Reports, type ReportControls } from '@/pages/siteAdmin/Reports'
import { Server, type ServerControls } from '@/pages/siteAdmin/Server'
import { Settings, type SettingsControls } from '@/pages/siteAdmin/Settings'
import { SignIn } from '@/pages/siteAdmin/SignIn'
import { Statistics } from '@/pages/siteAdmin/Statistics'

const REPORTS_REFRESH_MILLIS = 15_000

const AREAS = [
  'Übersicht',
  'Meldungen',
  'Statistik',
  'Konten',
  'Spiele',
  'Inhalte',
  'Server',
  'Einstellungen',
  'Protokoll',
] as const
type Area = (typeof AREAS)[number]

type AskedAbout = { account: string } | 'tmdbApiKeySave' | 'tmdbApiKeyRemoval' | 'languageModel'

type SignedInProps = RoomControls &
  AccountControls &
  GameControls &
  ServerControls &
  ReportControls &
  SettingsControls & {
    rooms: RoomSummaryView[]
    signedInAs?: string
    overviewCurrent: boolean
    problem?: string
    onDismissProblem: () => void
    onSignOut: () => void
    serverStatus?: ServerStatusView
    onShowServerStatus: () => void
    accounts?: AccountSummaryView[]
    accountNotice?: string
    onShowAccounts: () => void
    siteSettings?: SiteSettingsView
    onShowSiteSettings: () => void
    announcedTo?: number
    adminLog?: AdminLogEntryView[]
    onShowAdminLog: () => void
    reports?: ReportsView
    onShowReports: () => void
    usage?: UsageStatisticsView
    onShowUsage: (days: number) => void
    content: ContentDesk
  }

type SiteAdminPageProps = Omit<SignedInProps, 'rooms' | 'overviewCurrent'> & {
  rooms?: RoomSummaryView[]
  overviewCurrent?: boolean
  onSignIn: (secret: string) => void
  onSignInWithAccount: (username: string, password: string) => void
}

export function SiteAdminPage({
  rooms,
  overviewCurrent = true,
  onSignIn,
  onSignInWithAccount,
  ...signedIn
}: SiteAdminPageProps) {
  if (rooms) {
    return <SignedIn rooms={rooms} overviewCurrent={overviewCurrent} {...signedIn} />
  }
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <Logo shape="compact" className="text-4xl" />
        <h1 className="font-display text-2xl tracking-wide uppercase">Admin-Bereich</h1>
      </header>
      <SignIn
        problem={signedIn.problem}
        onSignIn={onSignIn}
        onSignInWithAccount={onSignInWithAccount}
      />
    </main>
  )
}

function SignedIn({
  rooms,
  signedInAs,
  overviewCurrent,
  problem,
  onDismissProblem,
  onSignOut,
  serverStatus,
  onShowServerStatus,
  accounts,
  accountNotice,
  onShowAccounts,
  siteSettings,
  onShowSiteSettings,
  announcedTo,
  adminLog,
  onShowAdminLog,
  reports,
  onShowReports,
  usage,
  onShowUsage,
  content,
  ...controls
}: SignedInProps) {
  const [area, setArea] = useState<Area>('Übersicht')
  const [openedEntry, setOpenedEntry] = useState<ContentAddress>()
  const [askedAbout, setAskedAbout] = useState<AskedAbout>()
  const [answeredAccounts, setAnsweredAccounts] = useState(accounts)
  const [answeredSettings, setAnsweredSettings] = useState(siteSettings)
  const [overviewCurrentBefore, setOverviewCurrentBefore] = useState(overviewCurrent)
  const askedAboutTmdbApiKey = askedAbout === 'tmdbApiKeySave' || askedAbout === 'tmdbApiKeyRemoval'
  const askedAboutSettings = askedAboutTmdbApiKey || askedAbout === 'languageModel'
  // Accounts sent anew answer the question, so a later problem belongs to the area again.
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

  useEffect(() => {
    if (overviewCurrent) onShowAccounts()
  }, [overviewCurrent, onShowAccounts])
  useEffect(() => {
    if (overviewCurrent) onShowSiteSettings()
  }, [overviewCurrent, onShowSiteSettings])
  // In every area, because the button of the reports tells how many are open.
  useEffect(() => {
    if (!overviewCurrent) return
    onShowReports()
    const refreshing = setInterval(onShowReports, REPORTS_REFRESH_MILLIS)
    return () => clearInterval(refreshing)
  }, [overviewCurrent, onShowReports])

  function askingAbout<Input extends unknown[]>(
    subject: AskedAbout | undefined,
    ask: (...input: Input) => void,
  ) {
    return (...input: Input) => {
      setAskedAbout(subject)
      ask(...input)
    }
  }
  function askingAboutTheAccount<Rest extends unknown[]>(
    ask: (username: string, ...rest: Rest) => void,
  ) {
    return (username: string, ...rest: Rest) => {
      setAskedAbout({ account: username })
      ask(username, ...rest)
    }
  }

  return (
    <main className="flex min-h-dvh w-full flex-col lg:flex-row">
      <header className="flex flex-col gap-4 px-4 pt-6 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:bg-card lg:py-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo shape="compact" className="text-4xl" />
          <h1 className="font-display text-2xl tracking-wide uppercase">Admin-Bereich</h1>
        </div>
        <nav aria-label="Bereiche" className="flex flex-wrap gap-2 lg:flex-col">
          {AREAS.map((name) => (
            <button
              key={name}
              type="button"
              aria-current={name === area ? 'page' : undefined}
              onClick={() => {
                onDismissProblem()
                setAskedAbout(undefined)
                setOpenedEntry(undefined)
                setArea(name)
              }}
              className={cn(
                'min-h-10 grow border px-3 text-left font-semibold outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring lg:min-h-12',
                name === area
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card text-card-foreground',
              )}
            >
              {name === 'Meldungen' && reports?.open ? `${name} (${reports.open})` : name}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3 lg:mt-auto lg:flex-col lg:items-start">
          <p className="min-w-0 text-sm break-words text-muted-foreground">
            {signedInAs ? `Angemeldet als ${signedInAs}` : 'Angemeldet mit dem Geheimnis'}
          </p>
          <Button size="sm" variant="secondary" onClick={onSignOut}>
            Abmelden
          </Button>
        </div>
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 lg:px-10 lg:py-8">
        {!overviewCurrent && (
          <Notice>Keine Verbindung zum Server. Die Übersicht ist nicht aktuell.</Notice>
        )}
        {siteSettings?.maintenance && area !== 'Server' && (
          <p className="border border-gold p-3">
            Der Wartungsmodus ist an. Niemand kann neue Räume öffnen.
          </p>
        )}
        {askedAbout === undefined && area !== 'Inhalte' && problem && <Problem>{problem}</Problem>}
        {area === 'Übersicht' && (
          <Overview
            rooms={rooms}
            games={siteSettings?.games ?? []}
            connected={overviewCurrent}
            status={serverStatus}
            onShowServerStatus={onShowServerStatus}
            onCloseRoom={controls.onCloseRoom}
            onAppointRoomAdmin={controls.onAppointRoomAdmin}
            onRemovePlayer={controls.onRemovePlayer}
            onPauseRoom={controls.onPauseRoom}
            onResumeRoom={controls.onResumeRoom}
          />
        )}
        {area === 'Meldungen' && (
          <Reports
            reports={reports}
            connected={overviewCurrent}
            onSettleReport={controls.onSettleReport}
            onEditEntry={(address) => {
              onDismissProblem()
              setOpenedEntry(address)
              setArea('Inhalte')
            }}
          />
        )}
        {area === 'Statistik' && (
          <Statistics usage={usage} connected={overviewCurrent} onShowUsage={onShowUsage} />
        )}
        {area === 'Konten' && (
          <Accounts
            accounts={accounts}
            ownUsername={signedInAs}
            notice={accountNotice}
            askedAboutAccount={typeof askedAbout === 'object' ? askedAbout.account : undefined}
            problem={problem}
            onResetPassword={askingAboutTheAccount(controls.onResetPassword)}
            onDeleteAccount={askingAboutTheAccount(controls.onDeleteAccount)}
            onSetSuperAdmin={askingAboutTheAccount(controls.onSetSuperAdmin)}
            onBlockAccount={askingAboutTheAccount(controls.onBlockAccount)}
          />
        )}
        {area === 'Spiele' && (
          <Games
            siteSettings={siteSettings}
            onSwitchGame={controls.onSwitchGame}
            onSwitchTestRound={controls.onSwitchTestRound}
            onSwitchMusicQuiz={controls.onSwitchMusicQuiz}
          />
        )}
        {area === 'Inhalte' && (
          <Contents
            desk={content}
            opened={openedEntry}
            connected={overviewCurrent}
            problem={problem}
            onDismissProblem={onDismissProblem}
          />
        )}
        {area === 'Server' && (
          <Server
            siteSettings={siteSettings}
            rooms={rooms.length}
            connected={overviewCurrent}
            announcedTo={announcedTo}
            onSwitchMaintenance={controls.onSwitchMaintenance}
            onSendAnnouncement={controls.onSendAnnouncement}
          />
        )}
        {area === 'Einstellungen' && (
          <Settings
            siteSettings={siteSettings}
            connected={overviewCurrent}
            checkingTmdbApiKey={askedAbout === 'tmdbApiKeySave' && problem === undefined}
            tmdbApiKeyProblem={askedAboutTmdbApiKey ? problem : undefined}
            languageModelProblem={askedAbout === 'languageModel' ? problem : undefined}
            onSaveTmdbApiKey={askingAbout('tmdbApiKeySave', controls.onSaveTmdbApiKey)}
            onRemoveTmdbApiKey={askingAbout('tmdbApiKeyRemoval', controls.onRemoveTmdbApiKey)}
            onSaveLanguageModel={askingAbout('languageModel', controls.onSaveLanguageModel)}
            onRemoveLanguageModel={askingAbout('languageModel', controls.onRemoveLanguageModel)}
            onSwitchThinkingBots={askingAbout(undefined, controls.onSwitchThinkingBots)}
          />
        )}
        {area === 'Protokoll' && (
          <AdminLog
            entries={adminLog}
            connected={overviewCurrent}
            onShowAdminLog={onShowAdminLog}
          />
        )}
      </div>
    </main>
  )
}
