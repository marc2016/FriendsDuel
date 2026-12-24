import { useEffect, useState } from 'react'

const LOOK_MILLIS = 100

/**
 * A number or a text from the pictures, which come past React. The component renders anew only when
 * it changes.
 */
export function useWatched<Value extends number | string | boolean>(read: () => Value) {
  const [value, setValue] = useState(read)
  useEffect(() => {
    const looking = setInterval(() => setValue(read()), LOOK_MILLIS)
    return () => clearInterval(looking)
  }, [read])
  return value
}
