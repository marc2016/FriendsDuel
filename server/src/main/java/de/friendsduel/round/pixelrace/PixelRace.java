package de.friendsduel.round.pixelrace;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * A race.
 *
 * @param tick the ticks driven since the light turned green
 * @param boxesBack for each box the tick in which it is back; it is there if that has passed
 * @param nextTrap the number of the next trap
 */
record PixelRace(
    PixelRaceSettings settings,
    TrackId track,
    long seed,
    int tick,
    List<Racer> racers,
    List<Integer> boxesBack,
    List<Trap> traps,
    int nextTrap,
    PixelRacePhase phase) {

  Road road() {
    return Road.of(track);
  }

  /** The progress at which a car is in the finish. */
  int finish() {
    return settings.laps() * road().lap();
  }

  Optional<Racer> racer(Nickname player) {
    return racers.stream().filter(racer -> racer.player().equals(player)).findFirst();
  }

  /** Everybody by place: first those in the finish, then the others by how far they have come. */
  List<Racer> ranking() {
    return racers.stream()
        .sorted(
            Comparator.comparingInt(
                    (Racer racer) -> racer.isRacing() ? Integer.MAX_VALUE : racer.finished())
                .thenComparing(
                    Comparator.comparingDouble((Racer racer) -> racer.car().progress()).reversed())
                .thenComparingInt(Racer::number))
        .toList();
  }

  /** What each place is worth: the last one 1 point, every better one a point more. */
  Map<Team, Integer> points() {
    List<Racer> ranking = ranking();
    Map<Team, List<Integer>> perTeam = new EnumMap<>(Team.class);
    for (int index = 0; index < ranking.size(); index++) {
      perTeam
          .computeIfAbsent(ranking.get(index).team(), team -> new ArrayList<>())
          .add(ranking.size() - index);
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    perTeam.forEach((team, places) ->
        points.put(
            team,
            (int) Math.round(places.stream().mapToInt(Integer::intValue).average().orElseThrow())));
    return points;
  }

  boolean isDecided() {
    return racers.stream().noneMatch(Racer::isRacing);
  }

  /** The moment of the current tick on the time line of the round. */
  Instant now() {
    return switch (phase) {
      case PixelRacePhase.Ready ready -> ready.timeLimit().start();
      case PixelRacePhase.Racing racing -> RaceRules.tickAfter(racing.start(), tick);
      case PixelRacePhase.Result result -> result.timeLimit().start();
      case PixelRacePhase.Over over -> Instant.EPOCH;
    };
  }

  PixelRace in(PixelRacePhase next) {
    return new PixelRace(settings, track, seed, tick, racers, boxesBack, traps, nextTrap, next);
  }

  PixelRace with(Racer changed) {
    return withRacers(
        racers.stream()
            .map(racer -> racer.player().equals(changed.player()) ? changed : racer)
            .toList());
  }

  PixelRace withRacers(List<Racer> next) {
    return new PixelRace(settings, track, seed, tick, next, boxesBack, traps, nextTrap, phase);
  }

  PixelRace without(Nickname player) {
    return withRacers(racers.stream().filter(racer -> !racer.player().equals(player)).toList());
  }

  /** The oldest trap goes when there are too many. */
  PixelRace withTrap(Extra kind, Spot spot) {
    List<Trap> next = new ArrayList<>(traps);
    next.add(new Trap(nextTrap, kind, spot.x(), spot.y(), tick + RaceRules.TRAP_TICKS));
    return new PixelRace(
        settings,
        track,
        seed,
        tick,
        racers,
        boxesBack,
        List.copyOf(next.subList(Math.max(0, next.size() - RaceRules.MOST_TRAPS), next.size())),
        nextTrap + 1,
        phase);
  }

  PixelRace after(int nextTick, List<Racer> nextRacers, List<Integer> boxes, List<Trap> left) {
    return new PixelRace(
        settings, track, seed, nextTick, nextRacers, List.copyOf(boxes), left, nextTrap, phase);
  }
}
