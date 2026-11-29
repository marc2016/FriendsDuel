export function invitationLink(code: string) {
  return `${window.location.origin}/r/${code}`
}

export function invitedRoomCode() {
  return window.location.pathname.match(/^\/r\/([^/]+)\/?$/)?.[1]
}
