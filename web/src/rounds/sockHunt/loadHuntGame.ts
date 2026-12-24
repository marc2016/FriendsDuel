// Phaser is large, so only who plays the sock hunt loads it.
export function loadHuntGame() {
  return import('./game/HuntGame')
}
