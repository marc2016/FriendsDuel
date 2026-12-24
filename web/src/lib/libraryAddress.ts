import { useCallback, useEffect, useState } from 'react'

export const LIBRARY_ADDRESS = '/spiele'

export function addressOfGame(game: string) {
  return `${LIBRARY_ADDRESS}/${game}`
}

type LibraryPlace = {
  /** The game whose details are open, or undefined on the overview. */
  game?: string
}

/** Where in the library of games the address points, or undefined for any other address. */
export function libraryPlace(): LibraryPlace | undefined {
  const match = window.location.pathname.match(/^\/spiele(?:\/([A-Za-z]+))?\/?$/)
  return match ? { game: match[1] } : undefined
}

/** The place in the library and a way to go to another address without loading the page anew. */
export function useLibraryPlace() {
  const [place, setPlace] = useState(libraryPlace)

  useEffect(() => {
    const follow = () => setPlace(libraryPlace())
    window.addEventListener('popstate', follow)
    return () => window.removeEventListener('popstate', follow)
  }, [])

  const go = useCallback((address: string) => {
    window.history.pushState(null, '', address)
    setPlace(libraryPlace())
    window.scrollTo(0, 0)
  }, [])

  return { place, go }
}
