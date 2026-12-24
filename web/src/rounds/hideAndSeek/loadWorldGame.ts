// Phaser is large, so only who plays hide-and-seek loads it, and those who first look at the map
// already meanwhile.
export function loadWorldGame() {
  return import('./world/WorldGame')
}
