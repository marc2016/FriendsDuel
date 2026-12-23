import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { snake, snakesView } from '@/rounds/pixelSnakes/fixtures'
import { PixelSnakesSpectatorView } from '@/rounds/pixelSnakes/PixelSnakesSpectatorView'

const PLAYING = snakesView()
const LONGER = snakesView({
  snakes: [
    snake('Anna', 'RED', [29, 28, 27, 26, 25, 24, 23]),
    snake('Ben', 'RED', [298, 299, 300, 301], { direction: 'LEFT' }),
    snake('Carla', 'BLUE', [102, 101, 100, 99]),
    snake('Dirk', 'BLUE', [200, 199, 198]),
  ],
  coins: [150, 250, 310, 120],
})

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <PixelSnakesSpectatorView key="playing" content={PLAYING} />,
        <PixelSnakesSpectatorView key="longer" content={LONGER} />,
      ]}
    />
  )
}
