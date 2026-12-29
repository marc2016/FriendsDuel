const NAMES = {
  account: 'friendsduel.signInKey',
  'site-admin': 'friendsduel.siteAdminKey',
} as const

/**
 * The key with which this device stays signed in. It lies in the local storage and, because Safari
 * empties that after seven days without a visit, also in a cookie. Only a cookie set by the server
 * lasts longer than that, so the server hands the key back as one.
 */
export function keyOfDevice(kind: keyof typeof NAMES) {
  const name = NAMES[kind]
  // Kept for a browser that allows the page no storage, as long as the page is open.
  let held: string | undefined
  let inCookie: string | undefined

  function remembered() {
    return stored(name) ?? cookie(name) ?? held
  }

  return {
    remembered,

    /** Keeps a new key, or without one the remembered key for another while. */
    keep(newKey?: string | null) {
      const key = newKey ?? remembered()
      if (!key) {
        return
      }
      try {
        window.localStorage.setItem(name, key)
      } catch {
        held = key
      }
      // Once for each time the page is opened is enough to renew it.
      if (inCookie !== key) {
        inCookie = key
        void putInCookie(kind, key)
      }
    },

    forget() {
      held = undefined
      inCookie = undefined
      try {
        window.localStorage.removeItem(name)
      } catch {
        // Nothing was stored then.
      }
      document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Strict`
    },
  }
}

// Without the cookie the key still lies in the local storage, so a failure is no problem to report.
async function putInCookie(kind: keyof typeof NAMES, key: string) {
  try {
    await fetch(`/device-keys/${kind}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    })
  } catch {
    return
  }
}

function stored(name: string) {
  try {
    return window.localStorage.getItem(name) ?? undefined
  } catch {
    return undefined
  }
}

function cookie(name: string) {
  return document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}
