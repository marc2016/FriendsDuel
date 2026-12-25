import Phaser from 'phaser'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { drawPicture, softPictures } from '@/looks/softPixels'

/** The writing in the pictures in the typeface of the page, see index.css. */
export function pictureWriting(size = 16) {
  return softPictures()
    ? {
        fontFamily: "'Trickfilm Display', sans-serif",
        fontStyle: '600',
        fontSize: `${size * 0.8}px`,
      }
    : { fontFamily: "'Pixel Text', monospace", fontSize: `${size}px` }
}

/** Draws a texture from pixels once, with round shapes where the look asks for them. */
export function paintTexture(
  scene: Phaser.Scene,
  name: string,
  { width, height }: { width: number; height: number },
  draw: (paint: Paint) => void,
) {
  if (scene.textures.exists(name)) {
    return name
  }
  const canvas = document.createElement('canvas')
  const soft = softPictures() && scene.renderer.type === Phaser.WEBGL
  drawPicture(canvas, { width, height }, soft, (context) =>
    draw((x, y, wide, high, colour) => {
      context.fillStyle = colour
      context.fillRect(x, y, wide, high)
    }),
  )
  const texture = scene.textures.addCanvas(name, canvas)!
  // The scene reckons with the drawn size, however fine the picture is.
  Object.assign(texture.source[0], { width, height })
  texture.get().setSize(width, height)
  return name
}

/** A picture of light and darkness, one point for each cell, that changes all the time. */
export function lightPicture(scene: Phaser.Scene, name: string, columns: number, rows: number) {
  const soft = softPictures()
  // Shown at half the size and enlarged again, the steps of the light melt into one another.
  const part = soft ? 2 : 1
  const texture = scene.textures.createCanvas(
    name,
    Math.ceil(columns / part),
    Math.ceil(rows / part),
  )!
  const cells = document.createElement('canvas')
  cells.width = columns
  cells.height = rows
  const context = soft ? cells.getContext('2d')! : texture.context
  const picture = context.createImageData(columns, rows)
  return {
    image: picture,
    /** How many cells one point of the texture covers along each side. */
    part,
    refresh() {
      context.putImageData(picture, 0, 0)
      if (soft) {
        texture.context.clearRect(0, 0, texture.width, texture.height)
        texture.context.drawImage(cells, 0, 0, columns / part, rows / part)
      }
      texture.refresh()
    },
  }
}

export type LightPicture = ReturnType<typeof lightPicture>

/** Graphics whose blocks get round ends where the look asks for them. */
export function pictureGraphics(scene: Phaser.Scene) {
  const graphics = scene.add.graphics()
  if (softPictures()) {
    graphics.fillRect = (x, y, width, height) =>
      graphics.fillRoundedRect(x, y, width, height, Math.min(width, height) / 2)
  }
  return graphics
}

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
    pixelArt: !softPictures(),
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
