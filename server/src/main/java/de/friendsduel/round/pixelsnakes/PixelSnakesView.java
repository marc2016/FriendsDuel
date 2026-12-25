package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Countdown;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.FinalWhistle;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Over;
import de.friendsduel.round.pixelsnakes.PixelSnakesPhase.Playing;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees: everything is the same for all, only {@code me} is the player's own.
 *
 * @param phase {@code countdown}, {@code playing}, {@code finalWhistle} or {@code over}
 * @param width the size of the arena in units, of which a snake is 12 wide
 * @param me the viewer's nickname, only for a player of the round
 * @param picture where the heads are; it always names the coins
 */
public record PixelSnakesView(
    String phase,
    int width,
    int height,
    List<SnakeView> snakes,
    SnakesPicture picture,
    @Nullable SnakesResult result,
    @Nullable String me) {

  /**
   * @param trail where the head was in the last ticks: x and y of the newest place, then of the one
   *     before and so on; empty while the snake waits
   */
  public record SnakeView(String nickname, Team team, String colour, List<Double> trail) {}

  public record SnakesResult(
      List<SnakesLength> lengths,
      Map<Team, Double> averages,
      List<Team> winners,
      List<String> longest,
      Map<Team, Integer> points) {}

  public record SnakesLength(String nickname, Team team, int length) {}

  static PixelSnakesView of(PixelSnakes round, Viewer viewer) {
    Map<Nickname, Team> players = round.players();
    List<SnakeView> snakes =
        round.snakes().stream()
            .filter(snake -> players.containsKey(snake.player()))
            .map(snake ->
                new SnakeView(
                    snake.player().value(),
                    players.get(snake.player()),
                    round.colours().get(snake.player().value()),
                    snake.trail().stream()
                        .flatMap(place -> Stream.of(place.x(), place.y()))
                        .toList()))
            .toList();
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
        round.arena().width(),
        round.arena().height(),
        snakes,
        SnakesPicture.of(round, true),
        result == null ? null : resultOf(result),
        own != null && own.isPresent() ? own.get().player().value() : null);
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
