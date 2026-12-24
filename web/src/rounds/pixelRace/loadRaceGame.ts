// Phaser is large, so only who plays the pixel race loads it.
export function loadRaceGame() {
  return import('./race/RaceGame')
}
