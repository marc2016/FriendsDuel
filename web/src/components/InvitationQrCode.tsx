import { QRCodeSVG } from 'qrcode.react'
import { invitationLink } from '@/lib/invitation'
import { cn } from '@/lib/utils'

/**
 * The invitation link of the room to scan with the camera of a phone. In every look it keeps the
 * black on white of the library and the light margin the standard asks for, so that every camera
 * reads it.
 */
export function InvitationQrCode({ code, className }: { code: string; className?: string }) {
  return (
    <QRCodeSVG
      value={invitationLink(code)}
      title="QR-Code mit dem Einladungslink"
      level="M"
      marginSize={4}
      className={cn('invitation-qr-code', className)}
    />
  )
}
