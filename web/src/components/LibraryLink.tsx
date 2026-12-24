import type { ComponentProps, MouseEvent } from 'react'

type LibraryLinkProps = Omit<ComponentProps<'a'>, 'href' | 'onClick'> & {
  href: string
  onGo: (address: string) => void
}

/** A link within the app: it changes the page without loading it anew, and still opens in a new tab. */
export function LibraryLink({ href, onGo, ...rest }: LibraryLinkProps) {
  function follow(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    onGo(href)
  }
  return <a href={href} onClick={follow} {...rest} />
}
