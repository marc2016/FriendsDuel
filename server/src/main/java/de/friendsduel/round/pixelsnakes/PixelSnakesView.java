package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Countdown;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.FinalWhistle;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Over;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees: everything is the same for all, only the planned turns are the player's
 * own.
 *
 * @param phase {@code countdown}, {@code playing}, {@code finalWhistle} or {@code over}
 * @param averages the average length per team, one decimal place
 * @param me the viewer's nickname, only for a player of the round
 * @param planned the viewer's own planned turns
 */
public record PixelSnakesView(
    String phase,
    int width,
    int height,
    List<SnakeView> snakes,
    List<Integer> coins,
    Map<Team, Double> averages,
    @Nullable SnakesResult result,
    @Nullable String me,
    List<Direction> planned,
    int stepsPerSecond,
    int waitSteps) {

  /**
   * @param cells the places of the snake, head first, empty while it waits
   * @param waiting the steps until the snake appears again, 0 on the field
   */
  public record SnakeView(
      String nickname,
      Team team,
      String colour,
      List<Integer> cells,
      Direction direction,
      int length,
      int waiting) {}

  public record SnakesResult(
      List<SnakesLength> lengths,
      Map<Team, Double> averages,
      List<Team> winners,
      List<String> longest,
      Map<Team, Integer> points) {}

  public record SnakesLength(String nickname, Team team, int length) {}

  static PixelSnakesView of(PixelSnakes round, Viewer viewer) {
    Map<de.friendsduel.room.Nickname, Team> players = round.players();
    List<SnakeView> snakes =
        round.snakes().stream()
            .filter(snake -> players.containsKey(snake.player()))
            .map(snake ->
                new SnakeView(
                    snake.player().value(),
                    players.get(snake.player()),
                    round.colours().get(snake.player().value()),
                    snake.cells(),
                    snake.direction(),
                    snake.length(),
                    snake.waiting()))
            .toList();
    Map<Team, Double> averages = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      OptionalDouble average =
          snakes.stream().filter(s -> s.team() == team).mapToInt(SnakeView::length).average();
      average.ifPresent(value -> averages.put(team, Math.round(value * 10) / 10.0));
    }
    var own = viewer instanceof Viewer.Player player ? round.snakeOf(player.nickname()) : null;
    HeatResult result =
        switch (round.phase()) {
          case FinalWhistle whistle -> whistle.result();
          case Over over -> over.result();
          case Countdown countdown -> null;
          case Playing playing -> null;
        };
    return new PixelSnakesView(
        switch (round.phase()) {
          case Countdown countdown -> "countdown";
          case Playing playing -> "playing";
          case FinalWhistle whistle -> "finalWhistle";
          case Over over -> "over";
        },
        round.width(),
        round.height(),
        snakes,
        round.coins(),
        Map.copyOf(averages),
        result == null ? null : resultOf(result),
        own != null && own.isPresent() ? own.get().player().value() : null,
        own != null && own.isPresent() ? own.get().planned() : List.of(),
        PixelSnakesRules.STEPS_PER_SECOND,
        PixelSnakesRules.WAIT_STEPS);
  }

  private static SnakesResult resultOf(HeatResult result) {
    return new SnakesResult(
        result.lengths().stream()
            .map(length -> new SnakesLength(length.nickname(), length.team(), length.length()))
            .toList(),
        result.averages(),
        result.winners(),
        result.longest(),
        result.points());
  }
}
