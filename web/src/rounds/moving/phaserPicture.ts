import Phaser from 'phaser'

/** The typeface of the page, see index.css. */
export const PICTURE_FONT = "'Pixel Text', monospace"

/** A Phaser game in the element that only draws, in real pixels of the screen. */
export function phaserPicture(
  parent: HTMLElement,
  scene: Phaser.Scene,
  backgroundColor: string,
  arrange: () => void,
) {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    scene,
    scale: { mode: Phaser.Scale.NONE, width: 1, height: 1 },
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    backgroundColor,
  })
  // Phaser draws in real pixels of the screen, and the page shows the picture smaller again.
  const fit = () => {
    const density = window.devicePixelRatio || 1
    const width = Math.max(1, Math.round(parent.clientWidth * density))
    const height = Math.max(1, Math.round(parent.clientHeight * density))
    game.scale.resize(width, height)
    game.canvas.style.width = `${parent.clientWidth}px`
    game.canvas.style.height = `${parent.clientHeight}px`
    arrange()
  }
  return { game, fit }
}
