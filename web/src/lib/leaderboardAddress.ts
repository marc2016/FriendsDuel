export function isLeaderboardAddress() {
  return /^\/bestenliste\/?$/.test(window.location.pathname)
}
