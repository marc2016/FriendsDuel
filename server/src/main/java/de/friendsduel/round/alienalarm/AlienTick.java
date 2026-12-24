package de.friendsduel.round.alienalarm;

import de.friendsduel.round.alienalarm.AlarmPicture.Burst;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * One tick of the field: gates open, aliens walk, lasers hit, and who gets through damages the
 * station.
 *
 * @param shock whether the station blew all aliens away
 */
record AlienTick(AlienAlarm round, List<Burst> bursts, boolean shock) {

  private static final int DROPS = 2;
  private static final double DROP_DISTANCE = 12;

  static AlienTick of(AlienAlarm before) {
    int tick = before.tick() + 1;
    int nextId = before.nextId();
    List<Burst> bursts = new ArrayList<>();
    Set<Integer> fast =
        before.attacking().stream()
            .filter(attacker -> attacker.turbo() > 0)
            .map(Attacker::colour)
            .collect(Collectors.toSet());
    List<Alien> aliens =
        new ArrayList<>(
            before.aliens().stream()
                .map(alien -> alien.moved(fast.contains(alien.colour())))
                .toList());
    for (Alien queen : aliens.stream().filter(Alien::lays).toList()) {
      if (aliens.size() < AlienAlarmRules.MOST_ALIENS) {
        aliens.add(
            Alien.of(nextId++, AlienKind.KRABBLER, queen.colour(), queen.pathX(), queen.pathY()));
      }
    }
    for (Gate gate : before.gates()) {
      if (gate.opensAt() <= tick) {
        EdgePlace place = EdgePlace.at(gate.edge());
        aliens.add(Alien.of(nextId++, gate.kind(), gate.colour(), place.x(), place.y()));
      }
    }

    for (Defender defender : before.defending()) {
      if (defender.shoots()) {
        shoot(defender, aliens);
      }
    }

    int hull = before.hull();
    List<Alien> left = new ArrayList<>();
    for (Alien alien : aliens) {
      if (alien.gone()) {
        bursts.add(AlarmPicture.burst(alien, false));
        if (alien.kind() == AlienKind.GLIBBER) {
          for (int drop = 0; drop < DROPS; drop++) {
            left.add(drop(nextId++, alien, drop == 0 ? -DROP_DISTANCE : DROP_DISTANCE));
          }
        }
      } else if (alien.arrived()) {
        bursts.add(AlarmPicture.burst(alien, true));
        hull = Math.max(0, hull - alien.kind().damage());
      } else {
        left.add(alien);
      }
    }

    boolean shock =
        hull > 0 && part(hull, before.mostHull()) < part(before.hull(), before.mostHull());
    if (shock) {
      left.forEach(alien -> bursts.add(AlarmPicture.burst(alien, false)));
      left.clear();
    }

    double energy =
        AlienAlarmRules.energyPerSecond(before.mostHull() / AlienAlarmRules.HULL_PER_DEFENDER)
            / Math.max(1, before.attacking().size())
            / AlienAlarmRules.TICKS_PER_SECOND;
    return new AlienTick(
        before.with(
            hull,
            before.defending().stream().map(Defender::afterATick).toList(),
            before.attacking().stream().map(each -> each.afterATick(energy)).toList(),
            before.gates().stream().filter(gate -> gate.opensAt() > tick).toList(),
            List.copyOf(left),
            nextId,
            tick),
        List.copyOf(bursts),
        shock);
  }

  /** In which part of its energy the station is, counted from the empty end. */
  private static int part(int hull, int most) {
    return (hull * AlienAlarmRules.SHOCK_PARTS + most - 1) / most;
  }

  /** The laser stops at the first alien in its way. */
  private static void shoot(Defender defender, List<Alien> aliens) {
    int nearest = -1;
    double nearestAlong = Double.MAX_VALUE;
    for (int index = 0; index < aliens.size(); index++) {
      Alien alien = aliens.get(index);
      double along = alien.gone() ? -1 : defender.hits(alien);
      if (along >= 0 && along < nearestAlong) {
        nearest = index;
        nearestAlong = along;
      }
    }
    if (nearest >= 0) {
      aliens.set(nearest, aliens.get(nearest).hit());
    }
  }

  /** The drops part to both sides of the way to the station. */
  private static Alien drop(int id, Alien glibber, double beside) {
    double toX = AlienAlarmRules.MIDDLE_X - glibber.pathX();
    double toY = AlienAlarmRules.MIDDLE_Y - glibber.pathY();
    double distance = Math.max(1, Math.hypot(toX, toY));
    return Alien.of(
        id,
        AlienKind.TROPFEN,
        glibber.colour(),
        glibber.pathX() - toY / distance * beside,
        glibber.pathY() + toX / distance * beside);
  }

  boolean stationHit() {
    return bursts.stream().anyMatch(Burst::arrived);
  }
}
