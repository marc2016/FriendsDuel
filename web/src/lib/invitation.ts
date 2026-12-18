export function invitationLink(code: string) {
  return `${window.location.origin}/r/${code}`
}

export function invitedRoomCode() {
  return window.location.pathname.match(/^\/r\/([^/]+)\/?$/)?.[1]
}

export function moveToSpectatorAddressOf(code: string) {
  window.history.replaceState(null, '', `/r/${code}/zuschauen`)
}

export function leaveInvitationAddress() {
  window.history.replaceState(null, '', '/')
}

export function leaveSpectatorAddress() {
  window.history.replaceState(null, '', '/')
}

export function watchedRoomCode() {
  return window.location.pathname.match(/^\/r\/([^/]+)\/zuschauen\/?$/)?.[1]
}
