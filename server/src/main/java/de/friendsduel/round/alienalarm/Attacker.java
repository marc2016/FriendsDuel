package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Nickname;

/**
 * One player who sends aliens.
 *
 * @param colour the number of the attacker in this half, which gives the colour
 * @param sent how many aliens and powers this player has used
 * @param turbo for how many more ticks the own aliens are fast
 */
record Attacker(Nickname player, int colour, double energy, int sent, int turbo) {

  boolean canPay(int price) {
    return energy >= price;
  }

  Attacker afterPaying(int price) {
    return new Attacker(player, colour, energy - price, sent + 1, turbo);
  }

  Attacker withTurbo() {
    return new Attacker(player, colour, energy, sent, AlienAlarmRules.TURBO_TICKS);
  }

  Attacker afterATick(double more) {
    return new Attacker(
        player,
        colour,
        Math.min(AlienAlarmRules.MOST_ENERGY, energy + more),
        sent,
        Math.max(0, turbo - 1));
  }
}
