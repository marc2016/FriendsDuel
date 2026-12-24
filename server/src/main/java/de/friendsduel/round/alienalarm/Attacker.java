package de.friendsduel.round.alienalarm;

import de.friendsduel.room.Nickname;

/**
 * One player who sends aliens.
 *
 * @param colour the number of the attacker in this half, which gives the colour
 * @param sent how many aliens this player has sent
 */
record Attacker(Nickname player, int colour, double energy, int sent) {

  boolean canPay(AlienKind kind) {
    return energy >= kind.price();
  }

  Attacker afterSending(AlienKind kind) {
    return new Attacker(player, colour, energy - kind.price(), sent + 1);
  }

  Attacker withMoreEnergy(double more) {
    return new Attacker(player, colour, Math.min(AlienAlarmRules.MOST_ENERGY, energy + more), sent);
  }
}
