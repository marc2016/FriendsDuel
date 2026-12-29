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

  /** With a new snake for this player, far away from the others. */
  PixelSnakes withPlayer(Nickname player, Team team) {
    Map<Team, List<Nickname>> nextTeams =
        Team.perTeam(each -> {
          Stream<Nickname> others =
              teams.getOrDefault(each, List.of()).stream().filter(other -> !other.equals(player));
          return (each == team ? Stream.concat(others, Stream.of(player)) : others).toList();
        });
    Map<String, String> nextColours = new LinkedHashMap<>(colours);
    nextColours.computeIfAbsent(player.value(), name -> freeColour());
    List<Snake> present = snakes.stream().filter(Snake::inArena).toList();
    return new PixelSnakes(
        settings,
        nextTeams,
        seed,
        Map.copyOf(nextColours),
        arena,
        Stream.concat(
                snakes.stream(), Stream.of(Snake.at(StartPlaces.freest(arena, present), player)))
            .toList(),
        coins,
        tick,
        removed.stream()
            .filter(other -> !other.equals(player))
            .collect(Collectors.toUnmodifiableSet()),
        phase);
  }

  private String freeColour() {
    return PixelSnakesRules.COLOURS.stream()
        .filter(colour -> !colours.containsValue(colour))
        .findFirst()
        .orElseGet(
            () -> PixelSnakesRules.COLOURS.get(colours.size() % PixelSnakesRules.COLOURS.size()));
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

  /** Teammates drive through each other. */
  boolean areTeammates(Nickname one, Nickname other) {
    return teams.values().stream().anyMatch(team -> team.contains(one) && team.contains(other));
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
