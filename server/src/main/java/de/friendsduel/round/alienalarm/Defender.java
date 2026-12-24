package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Nickname;

/**
 * One player on the station.
 *
 * @param angle where the laser points, in degrees clockwise from the right
 * @param fires whether the player holds the trigger
 * @param hot whether the laser is overheated and has to cool down first
 * @param aimedAt the tick of the last aim
 * @param jam for how many more ticks the laser is jammed and then safe from the next jam
 */
record Defender(
    Nickname player,
    int x,
    int y,
    int angle,
    boolean fires,
    int heat,
    boolean hot,
    int aimedAt,
    int jam) {

  /** Places around the reactor, evenly spread, and none right behind it, where it would hide. */
  static Defender at(Nickname player, int index, int defenders) {
    double step = 2 * Math.PI / defenders;
    double turn = Math.PI / 2 + step * (defenders % 2 == 0 ? index + 0.5 : index);
    int x = (int) Math.round(AlienAlarmRules.MIDDLE_X + Math.cos(turn) * 52);
    int y = (int) Math.round(AlienAlarmRules.MIDDLE_Y + 20 + Math.sin(turn) * 38);
    return new Defender(
        player, x, y, x < AlienAlarmRules.MIDDLE_X ? 180 : 0, false, 0, false, 0, 0);
  }

  Defender aimed(int angle, boolean fires, int tick) {
    return new Defender(player, x, y, angle, fires, heat, hot, tick, jam);
  }

  Defender withJam() {
    int ticks = AlienAlarmRules.JAM_TICKS + AlienAlarmRules.SAFE_TICKS;
    return new Defender(player, x, y, angle, fires, heat, hot, aimedAt, ticks);
  }

  boolean jammed() {
    return jam > AlienAlarmRules.SAFE_TICKS;
  }

  boolean canBeJammed() {
    return jam == 0;
  }

  boolean shoots() {
    return fires && !hot && !jammed();
  }

  Defender afterATick() {
    int next =
        shoots()
            ? Math.min(AlienAlarmRules.MOST_HEAT, heat + AlienAlarmRules.HEAT_PER_TICK)
            : Math.max(0, heat - AlienAlarmRules.COOLING_PER_TICK);
    boolean stillHot = hot ? next > AlienAlarmRules.COOL_AGAIN : next >= AlienAlarmRules.MOST_HEAT;
    return new Defender(player, x, y, angle, fires, next, stillHot, aimedAt, Math.max(0, jam - 1));
  }

  /** How far along the laser the alien is hit, or a negative number if it is not. */
  double hits(Alien alien) {
    double byX = alien.placeX() - x;
    double byY = alien.bodyY() - (y - AlienAlarmRules.LASER_HEIGHT);
    double directionX = Math.cos(Math.toRadians(angle));
    double directionY = Math.sin(Math.toRadians(angle));
    double along = byX * directionX + byY * directionY;
    double beside = Math.abs(byX * directionY - byY * directionX);
    return along >= 0 && along <= AlienAlarmRules.LASER_REACH && beside <= alien.kind().radius()
        ? along
        : -1;
  }
}
