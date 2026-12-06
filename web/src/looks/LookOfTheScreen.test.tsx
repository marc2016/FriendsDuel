import { render } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'

test('names the look on the page before the browser paints the screen', () => {
  const looksSeenBeforePainting: (string | undefined)[] = []
  function FirstPaint() {
    useLayoutEffect(() => {
      looksSeenBeforePainting.push(document.documentElement.dataset.look)
    })
    return null
  }

  render(
    <>
      <LookOfTheScreen look="comic-pop">{null}</LookOfTheScreen>
      <FirstPaint />
    </>,
  )

  expect(looksSeenBeforePainting).toEqual(['comic-pop'])
})
