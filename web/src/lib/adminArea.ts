export function isAdminAreaAddress() {
  return /^\/admin\/?$/.test(window.location.pathname)
}
