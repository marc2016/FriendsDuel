package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundStart;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SplittableRandom;
import java.util.function.UnaryOperator;
import java.util.stream.Stream;

/**
 * A round of the snowball fight.
 *
 * @param left the team on the left side, drawn by chance
 * @param throwers the players, without those the room admin removed
 * @param flying the balls in the air
 * @param seed for what is left to chance in each throw
 * @param thrown how many balls were thrown so far
 * @param tick up to which tick the balls in the air were checked
 */
record SnowballFight(
    SnowballFightSettings settings,
    Team left,
    List<Thrower> throwers,
    List<Snowball> flying,
    List<SnowWall> walls,
    List<GiantBalloon> balloons,
    long seed,
    int thrown,
    int tick,
    SnowballFightPhase phase) {

  static SnowballFight of(
      SnowballFightSettings settings, RoundStart start, SnowballFightPhase phase) {
    SplittableRandom random = new SplittableRandom(start.seed());
    Team left = random.nextBoolean() ? Team.RED : Team.BLUE;
    List<Thrower> throwers = new ArrayList<>();
    for (Team team : Team.values()) {
      List<Nickname> players = start.teams().getOrDefault(team, List.of());
      boolean leftSide = team == left;
      double x =
          leftSide
              ? SnowballFightRules.START
              : SnowballFightRules.LENGTH - SnowballFightRules.START;
      // The players of a team stand next to each other over the whole width of the field.
      double between = SnowballFightRules.WIDTH / (players.size() + 1);
      for (Nickname player : players) {
        double z = between * (players.indexOf(player) + 1);
        throwers.add(Thrower.ready(player, team, Walk.standing(x, z, leftSide)));
      }
    }
    return new SnowballFight(
        settings,
        left,
        List.copyOf(throwers),
        List.of(),
        SnowWall.of(left),
        settings.giants() ? GiantBalloon.of(random, settings.seconds()) : List.of(),
        start.seed(),
        0,
        0,
        phase);
  }

  Optional<Thrower> thrower(Nickname player) {
    return throwers.stream().filter(thrower -> thrower.player().equals(player)).findFirst();
  }

  /** 1 if the team throws to the right, -1 if to the left. */
  int direction(Team team) {
    return team == left ? 1 : -1;
  }

  /** Whether a ball of this player is still on its way; until then the player stands still. */
  boolean hasBallInTheAir(Nickname player) {
    return flying.stream().anyMatch(ball -> ball.nickname().equals(player.value()));
  }

  SnowballFight in(SnowballFightPhase next) {
    return with(throwers, flying, walls, balloons, thrown, tick, next);
  }

  SnowballFight atTick(int next) {
    return with(throwers, flying, walls, balloons, thrown, next, phase);
  }

  SnowballFight changing(Nickname player, UnaryOperator<Thrower> change) {
    List<Thrower> next =
        throwers.stream()
            .map(thrower -> thrower.player().equals(player) ? change.apply(thrower) : thrower)
            .toList();
    return with(next, flying, walls, balloons, thrown, tick, phase);
  }

  SnowballFight without(Nickname player) {
    List<Thrower> next =
        throwers.stream().filter(thrower -> !thrower.player().equals(player)).toList();
    return with(next, flying, walls, balloons, thrown, tick, phase);
  }

  SnowballFight withThrown(Snowball ball) {
    List<Snowball> next = Stream.concat(flying.stream(), Stream.of(ball)).toList();
    return with(throwers, next, walls, balloons, thrown + 1, tick, phase);
  }

  SnowballFight withoutBall(Snowball ball) {
    List<Snowball> next = flying.stream().filter(other -> other.id() != ball.id()).toList();
    return with(throwers, next, walls, balloons, thrown, tick, phase);
  }

  SnowballFight withoutBalls() {
    return with(throwers, List.of(), walls, balloons, thrown, tick, phase);
  }

  SnowballFight withWall(SnowWall changed) {
    List<SnowWall> next =
        walls.stream().map(wall -> wall.id() == changed.id() ? changed : wall).toList();
    return with(throwers, flying, next, balloons, thrown, tick, phase);
  }

  SnowballFight withCaught(GiantBalloon balloon) {
    List<GiantBalloon> next =
        balloons.stream()
            .map(other -> other.id() == balloon.id() ? balloon.taken() : other)
            .toList();
    return with(throwers, flying, walls, next, thrown, tick, phase);
  }

  private SnowballFight with(
      List<Thrower> nextThrowers,
      List<Snowball> nextFlying,
      List<SnowWall> nextWalls,
      List<GiantBalloon> nextBalloons,
      int nextThrown,
      int nextTick,
      SnowballFightPhase nextPhase) {
    return new SnowballFight(
        settings,
        left,
        nextThrowers,
        nextFlying,
        nextWalls,
        nextBalloons,
        seed,
        nextThrown,
        nextTick,
        nextPhase);
  }

  /**
   * What the hits of a team brought for each of its players, so that a small team is not behind.
   */
  private double averageOf(Team team) {
    return throwers.stream()
        .filter(thrower -> thrower.team() == team)
        .mapToInt(Thrower::points)
        .average()
        .orElse(0);
  }

  /** All points for the better team, for both when they are level, unless nobody hit anything. */
  Map<Team, Integer> roundPoints() {
    double red = averageOf(Team.RED);
    double blue = averageOf(Team.BLUE);
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    points.put(Team.RED, red > 0 && red >= blue ? settings.points() : 0);
    points.put(Team.BLUE, blue > 0 && blue >= red ? settings.points() : 0);
    return points;
  }
}
