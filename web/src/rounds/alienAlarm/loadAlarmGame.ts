// Phaser is large, so only who plays the alien alarm loads it.
export function loadAlarmGame() {
  return import('./game/AlarmGame')
}
