import { useState } from 'react'
import { cn } from '@/lib/utils'

type PosterImageProps = {
  url: string
  name: string
  className?: string
}

export function PosterImage({ url, name, className }: PosterImageProps) {
  const [shown, setShown] = useState(url)
  const [failed, setFailed] = useState<string | null>(null)
  const show = (loaded: string) => () => setShown(loaded)
  const fail = (failing: string) => () => {
    setShown(failing)
    setFailed(failing)
  }
  return (
    <>
      {failed === shown ? (
        <p className={cn('grid place-items-center text-muted-foreground', className)}>
          Plakat lädt nicht
        </p>
      ) : (
        <img
          src={shown}
          alt={name}
          className={cn('object-contain', className)}
          onError={fail(shown)}
        />
      )}
      {url !== shown && <img src={url} alt="" hidden onLoad={show(url)} onError={fail(url)} />}
    </>
  )
}
