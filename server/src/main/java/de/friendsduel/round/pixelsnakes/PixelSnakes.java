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
import org.jspecify.annotations.Nullable;

/**
 * A round of pixel snakes.
 *
 * @param colours the colour of every player's snake
 * @param coins the places of the coins
 * @param step the number of steps played
 * @param playingSince when the playing time began, on the time line of the round
 * @param removed players the room admin removed during the round
 */
record PixelSnakes(
    PixelSnakesSettings settings,
    Map<Team, List<Nickname>> teams,
    long seed,
    Map<String, String> colours,
    int width,
    int height,
    List<Snake> snakes,
    List<Integer> coins,
    int step,
    @Nullable Instant playingSince,
    Set<Nickname> removed,
    PixelSnakesPhase phase) {

  PixelSnakes in(PixelSnakesPhase next) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        width,
        height,
        snakes,
        coins,
        step,
        playingSince,
        removed,
        next);
  }

  PixelSnakes playingFrom(Instant at, PixelSnakesPhase playing) {
    return new PixelSnakes(
        settings, teams, seed, colours, width, height, snakes, coins, step, at, removed, playing);
  }

  PixelSnakes withSnakes(List<Snake> next) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        width,
        height,
        next,
        coins,
        step,
        playingSince,
        removed,
        phase);
  }

  PixelSnakes stepped(List<Snake> nextSnakes, List<Integer> nextCoins) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        width,
        height,
        nextSnakes,
        nextCoins,
        step + 1,
        playingSince,
        removed,
        phase);
  }

  PixelSnakes without(Nickname player) {
    return new PixelSnakes(
        settings,
        teams,
        seed,
        colours,
        width,
        height,
        snakes.stream().filter(snake -> !snake.player().equals(player)).toList(),
        coins,
        step,
        playingSince,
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

  /** When the next step is due, on the time line of the round; empty outside the playing time. */
  Optional<Instant> nextStep() {
    return playingSince == null
        ? Optional.empty()
        : Optional.of(playingSince.plus(PixelSnakesRules.stepAfterStart(step + 1)));
  }

  int coinsWanted() {
    return players().size() + PixelSnakesRules.EXTRA_COINS;
  }
}
