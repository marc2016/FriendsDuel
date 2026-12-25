// Phaser is large, so only who plays the night in the museum loads it.
export function loadMuseumGame() {
  return import('./game/MuseumGame')
}
