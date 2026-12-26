// Phaser is large, so only who plays the snowball fight loads it.
export function loadFightGame() {
  return import('./game/FightGame')
}
