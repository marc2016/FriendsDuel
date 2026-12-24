import { useId, useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AccountSummaryView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Confirmation, Detail, Notice, Section } from '@/pages/siteAdmin/parts'

const DAY = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short' })

export type AccountControls = {
  onResetPassword: (username: string, newPassword: string) => void
  onDeleteAccount: (username: string) => void
  onSetSuperAdmin: (username: string, superAdmin: boolean) => void
  onBlockAccount: (username: string, blocked: boolean) => void
}

export function Accounts({
  accounts,
  ownUsername,
  notice,
  askedAboutAccount,
  problem,
  onResetPassword,
  onDeleteAccount,
  onSetSuperAdmin,
  onBlockAccount,
}: AccountControls & {
  accounts?: AccountSummaryView[]
  ownUsername?: string
  notice?: string
  askedAboutAccount?: string
  problem?: string
}) {
  return (
    <Section title="Konten">
      {notice && <Notice>{notice}</Notice>}
      {accounts?.length === 0 && (
        <p className="text-muted-foreground">Es gibt noch keine Konten.</p>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {accounts?.map((account) => (
          <AccountCard
            key={account.username}
            account={account}
            own={account.username === ownUsername}
            problem={askedAboutAccount === account.username ? problem : undefined}
            onResetPassword={(newPassword) => onResetPassword(account.username, newPassword)}
            onDelete={() => onDeleteAccount(account.username)}
            onSetSuperAdmin={(superAdmin) => onSetSuperAdmin(account.username, superAdmin)}
            onBlock={(blocked) => onBlockAccount(account.username, blocked)}
          />
        ))}
      </div>
    </Section>
  )
}

function AccountCard({
  account,
  own,
  problem,
  onResetPassword,
  onDelete,
  onSetSuperAdmin,
  onBlock,
}: {
  account: AccountSummaryView
  own: boolean
  problem?: string
  onResetPassword: (newPassword: string) => void
  onDelete: () => void
  onSetSuperAdmin: (superAdmin: boolean) => void
  onBlock: (blocked: boolean) => void
}) {
  const [asking, setAsking] = useState<'nothing' | 'newPassword' | 'deletion' | 'block' | 'role'>(
    'nothing',
  )
  const [accountAskedAbout, setAccountAskedAbout] = useState(account)

  // A new overview from the server answers what was asked about the account.
  if (account !== accountAskedAbout) {
    setAccountAskedAbout(account)
    setAsking('nothing')
  }

  return (
    <section
      aria-label={`Konto ${account.username}`}
      className={`flex min-w-0 flex-col gap-3 ${CARD}`}
    >
      <p className="min-w-0 font-display text-2xl break-words">{account.username}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {account.superAdmin && <Detail term="Rolle">Super-Admin</Detail>}
        {account.blocked && <Detail term="Stand">gesperrt</Detail>}
        <Detail term="Spitzname">{account.nickname}</Detail>
        <Detail term="Registriert">{DAY.format(account.registeredAt)}</Detail>
        <Detail term="Abende">{account.evenings}</Detail>
      </dl>
      {problem && <Problem>{problem}</Problem>}
      {asking === 'newPassword' && (
        <PasswordReset onReset={onResetPassword} onCancel={() => setAsking('nothing')} />
      )}
      {asking === 'deletion' && (
        <Confirmation
          question={`Konto ${account.username} wirklich löschen? Anmeldung, Spitzname, Figur, Zahlen und Verlauf sind dann weg, und alle Geräte des Kontos werden abgemeldet.`}
          confirm="Ja, löschen"
          onConfirm={onDelete}
          onCancel={() => setAsking('nothing')}
        />
      )}
      {asking === 'block' && (
        <Confirmation
          question={`Konto ${account.username} wirklich sperren? Alle Geräte des Kontos werden abgemeldet, und eine Anmeldung ist nicht mehr möglich. Zahlen und Verlauf bleiben erhalten.${account.superAdmin ? ' Die Rolle Super-Admin geht verloren.' : ''}`}
          confirm="Ja, sperren"
          onConfirm={() => onBlock(true)}
          onCancel={() => setAsking('nothing')}
        />
      )}
      {asking === 'role' && (
        <Confirmation
          question={`${account.username} wirklich zum Super-Admin machen? Super-Admins dürfen hier alles: Räume schließen, Konten löschen und Einstellungen ändern.`}
          confirm="Ja, zum Super-Admin"
          onConfirm={() => onSetSuperAdmin(true)}
          onCancel={() => setAsking('nothing')}
        />
      )}
      {asking === 'nothing' && (
        <div className="flex flex-wrap gap-3">
          {!own && account.superAdmin && (
            <Button variant="secondary" onClick={() => onSetSuperAdmin(false)}>
              Rolle entziehen
            </Button>
          )}
          {!own && !account.superAdmin && !account.blocked && (
            <Button variant="secondary" onClick={() => setAsking('role')}>
              Zum Super-Admin
            </Button>
          )}
          <Button variant="secondary" onClick={() => setAsking('newPassword')}>
            Passwort zurücksetzen
          </Button>
          {!own && account.blocked && (
            <Button variant="secondary" onClick={() => onBlock(false)}>
              Entsperren
            </Button>
          )}
          {!own && !account.blocked && (
            <Button variant="secondary" onClick={() => setAsking('block')}>
              Sperren
            </Button>
          )}
          {!own && (
            <Button variant="danger" onClick={() => setAsking('deletion')}>
              Löschen
            </Button>
          )}
        </div>
      )}
      {own && <p className="text-sm text-muted-foreground">Das ist dein eigenes Konto.</p>}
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
