import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { invitationLink } from '@/lib/invitation'

/** Copies the invitation link; nothing where the browser gives no clipboard. */
export function CopyLink({ code }: { code: string }) {
  const [copied, markCopied] = useState(false)
  if (!navigator.clipboard) return null
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          navigator.clipboard.writeText(invitationLink(code)).then(() => markCopied(true))
        }
      >
        Link kopieren
      </Button>
      <span role="status" className="text-sm text-gold">
        {copied && '✓ Kopiert'}
      </span>
    </div>
  )
}

/** Hands the invitation link to an app of the phone, such as a messenger; elsewhere copies it. */
export function ShareLink({ code }: { code: string }) {
  if (typeof navigator.share !== 'function') return <CopyLink code={code} />
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() =>
        navigator
          .share({
            title: 'FriendsDuel',
            text: `Spiel mit mir FriendsDuel! Raum-Code ${code}`,
            url: invitationLink(code),
          })
          // Closing the menu of the phone without choosing an app is no error.
          .catch(() => undefined)
      }
    >
      Link teilen
    </Button>
  )
}
