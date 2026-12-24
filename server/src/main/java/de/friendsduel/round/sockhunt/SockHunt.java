package de.friendsduel.round.sockhunt;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.UnaryOperator;
import java.util.stream.Stream;

/**
 * A round of the sock hunt.
 *
 * @param socks all flights of the hunt, in the order in which they begin
 * @param caught the socks that hang on the line again
 * @param hunters the players, without those the room admin removed
 * @param catAwakeUntil in milliseconds since the hunt began
 * @param tick the ticks played
 */
record SockHunt(
    SockHuntSettings settings,
    List<Sock> socks,
    List<SockCatch> caught,
    List<Hunter> hunters,
    int catAwakeUntil,
    int tick,
    SockHuntPhase phase) {

  Optional<Hunter> hunter(Nickname player) {
    return hunters.stream().filter(hunter -> hunter.player().equals(player)).findFirst();
  }

  boolean isCaught(Sock sock) {
    return caught.stream().anyMatch(done -> done.sock() == sock.id());
  }

  /** The socks in the air, the nearest first, because it covers the others. */
  List<Sock> flyingAt(int time) {
    return socks.stream()
        .filter(sock -> sock.fliesAt(time) && !isCaught(sock))
        .sorted(Comparator.comparing(Sock::distance))
        .toList();
  }

  /** Whether the team has caught the partner of this sock and still needs this one. */
  boolean completesPair(Sock sock, Team team) {
    return !sock.isGolden()
        && caught.stream()
                    .filter(done -> done.team() == team && socks.get(done.sock()).looksLike(sock))
                    .count()
                % 2
            == 1;
  }

  boolean isCatAsleepAt(int time) {
    return time >= catAwakeUntil;
  }

  SockHunt in(SockHuntPhase next) {
    return new SockHunt(settings, socks, caught, hunters, catAwakeUntil, tick, next);
  }

  SockHunt nextTick() {
    return new SockHunt(settings, socks, caught, hunters, catAwakeUntil, tick + 1, phase);
  }

  SockHunt changing(Nickname player, UnaryOperator<Hunter> change) {
    return withHunters(
        hunters.stream()
            .map(hunter -> hunter.player().equals(player) ? change.apply(hunter) : hunter)
            .toList());
  }

  SockHunt without(Nickname player) {
    return withHunters(hunters.stream().filter(hunter -> !hunter.player().equals(player)).toList());
  }

  private SockHunt withHunters(List<Hunter> next) {
    return new SockHunt(settings, socks, caught, next, catAwakeUntil, tick, phase);
  }

  SockHunt withCaught(Sock sock, Team team) {
    return new SockHunt(
        settings,
        socks,
        Stream.concat(caught.stream(), Stream.of(new SockCatch(sock.id(), team))).toList(),
        hunters,
        catAwakeUntil,
        tick,
        phase);
  }

  SockHunt withCatAwakeUntil(int time) {
    return new SockHunt(settings, socks, caught, hunters, time, tick, phase);
  }

  /** What a team caught, at least 0. */
  int sumOf(Team team) {
    return Math.max(
        0, hunters.stream().filter(hunter -> hunter.team() == team).mapToInt(Hunter::points).sum());
  }

  private double averageOf(Team team) {
    long players = hunters.stream().filter(hunter -> hunter.team() == team).count();
    return players == 0 ? 0 : sumOf(team) / (double) players;
  }

  /** The points of the evening, shared by what the players of each team caught on average. */
  Map<Team, Integer> roundPoints() {
    double red = averageOf(Team.RED);
    double blue = averageOf(Team.BLUE);
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    if (red == blue) {
      // Nobody gets the odd point of a tie.
      int half = red == 0 ? 0 : settings.points() / 2;
      points.put(Team.RED, half);
      points.put(Team.BLUE, half);
      return points;
    }
    int forRed = (int) Math.round(settings.points() * red / (red + blue));
    points.put(Team.RED, forRed);
    points.put(Team.BLUE, settings.points() - forRed);
    return points;
  }
}
