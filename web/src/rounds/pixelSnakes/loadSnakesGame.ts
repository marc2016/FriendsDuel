// Phaser is large, so only who plays the pixel snakes loads it.
export function loadSnakesGame() {
  return import('./arena/SnakesGame')
}
