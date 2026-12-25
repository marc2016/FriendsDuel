package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * A round of pixel snakes.
 *
 * @param colours the colour of every player's snake
 * @param tick the ticks played since the countdown
 * @param removed players the room admin removed during the round
 */
record PixelSnakes(
    PixelSnakesSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    Map<String, String> colours,
    Arena arena,
    List<Snake> snakes,
    List<Spot> coins,
    int tick,
    Set<Nickname> removed,
    PixelSnakesPhase phase) {

  PixelSnakes in(PixelSnakesPhase next) {
    return new PixelSnakes(
        settings, teams, seed, colours, arena, snakes, coins, tick, removed, next);
  }

  PixelSnakes with(Snake changed) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        arena,
        snakes.stream()
            .map(snake -> snake.player().equals(changed.player()) ? changed : snake)
            .toList(),
        coins,
        tick,
        removed,
        phase);
  }

  PixelSnakes after(int nextTick, List<Snake> nextSnakes, List<Spot> nextCoins) {
    return new PixelSnakes(
        settings, teams, seed, colours, arena, nextSnakes, nextCoins, nextTick, removed, phase);
  }

  PixelSnakes without(Nickname player) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        arena,
        snakes.stream().filter(snake -> !snake.player().equals(player)).toList(),
        coins,
        tick,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        phase);
  }

  /** Everyone who takes part and was not removed, with the team, in the order of the teams. */
  Map<Nickname, Team> players() {
    Map<Nickname, Team> players = new LinkedHashMap<>();
    for (Team team : Team.values()) {
      teams.getOrDefault(team, List.of()).stream()
          .filter(player -> !removed.contains(player))
          .forEach(player -> players.put(player, team));
    }
    return players;
  }

  Optional<Snake> snakeOf(Nickname player) {
    return snakes.stream().filter(snake -> snake.player().equals(player)).findFirst();
  }

  int coinsWanted() {
    return snakes.size() * PixelSnakesRules.COINS_PER_PLAYER + PixelSnakesRules.EXTRA_COINS;
  }

  /** The moment of the current tick on the time line of the round. */
  Instant now() {
    return switch (phase) {
      case PixelSnakesPhase.Countdown countdown -> countdown.timeLimit().start();
      case PixelSnakesPhase.Playing playing ->
          PixelSnakesRules.tickAfter(playing.timeLimit().start(), tick);
      case PixelSnakesPhase.FinalWhistle whistle -> whistle.timeLimit().start();
      case PixelSnakesPhase.Over over -> Instant.EPOCH;
    };
  }
}
