package de.friendsduel.round.alienalarm;

import java.util.List;

/**
 * Where everything is at a moment. Nothing in it is secret, so everybody gets the same.
 *
 * @param time the moment in milliseconds, on the time line of the round
 * @param left what is left of the station, in percent
 * @param bursts what went up in pixels in this tick
 */
public record AlarmPicture(
    long time,
    int left,
    List<SeenAlien> aliens,
    List<SeenGate> gates,
    List<SeenDefender> defenders,
    List<SeenAttacker> attackers,
    List<Burst> bursts) {

  /**
   * @param colour the number of the attacker who sent it
   * @param health what is left of it, in percent
   * @param hidden whether only its own team should see it clearly
   */
  public record SeenAlien(
      int id, AlienKind kind, int colour, double x, double y, int health, boolean hidden) {}

  public record SeenGate(int edge, int colour) {}

  public record SeenDefender(
      String nickname,
      int x,
      int y,
      int angle,
      boolean shoots,
      int heat,
      boolean hot,
      boolean jammed) {}

  /**
   * @param turbo whether the aliens of the attacker are fast
   */
  public record SeenAttacker(String nickname, int colour, int energy, boolean turbo) {}

  /**
   * @param arrived whether the alien reached the station instead of being hit
   */
  public record Burst(int id, int colour, double x, double y, boolean arrived) {}

  static AlarmPicture of(AlienAlarm round, List<Burst> bursts) {
    return new AlarmPicture(
        round.now().toEpochMilli(),
        round.left(),
        round.aliens().stream()
            .map(alien ->
                new SeenAlien(
                    alien.id(),
                    alien.kind(),
                    alien.colour(),
                    tenths(alien.placeX()),
                    tenths(alien.placeY()),
                    alien.health() * 100 / alien.kind().health(),
                    alien.hidden()))
            .toList(),
        round.gates().stream().map(gate -> new SeenGate(gate.edge(), gate.colour())).toList(),
        round.defending().stream()
            .map(defender ->
                new SeenDefender(
                    defender.player().value(),
                    defender.x(),
                    defender.y(),
                    defender.angle(),
                    defender.shoots(),
                    defender.heat(),
                    defender.hot(),
                    defender.jammed()))
            .toList(),
        round.attacking().stream()
            .map(attacker ->
                new SeenAttacker(
                    attacker.player().value(),
                    attacker.colour(),
                    (int) attacker.energy(),
                    attacker.turbo() > 0))
            .toList(),
        bursts);
  }

  static Burst burst(Alien alien, boolean arrived) {
    return new Burst(
        alien.id(), alien.colour(), tenths(alien.placeX()), tenths(alien.bodyY()), arrived);
  }

  private static double tenths(double place) {
    return Math.round(place * 10) / 10.0;
  }
}
