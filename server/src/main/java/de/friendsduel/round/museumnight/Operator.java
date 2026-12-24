package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;

/**
 * Somebody at the cameras.
 *
 * @param turning the direction in which the chosen camera turns while a button is held
 * @param alarmAgainAt the tick from which the next alarm works
 */
record Operator(Nickname player, int camera, int turning, int alarmAgainAt) {

  Operator at(int other) {
    return new Operator(player, other, 0, alarmAgainAt);
  }

  Operator turning(int direction) {
    return new Operator(player, camera, direction, alarmAgainAt);
  }

  Operator afterAnAlarm(int tick) {
    return new Operator(player, camera, turning, tick + MuseumNightRules.ALARM_PAUSE_TICKS);
  }
}
