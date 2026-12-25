package de.friendsduel.round.pixelsnakes;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * Where the heads are after a tick, the same for everybody. The devices know the bodies from the
 * pictures before and move the snakes on by themselves until the next one.
 *
 * @param time the moment in milliseconds, on the time line of the round
 * @param coins all the coins, or null when they are the same as in the tick before
 */
public record SnakesPicture(
    long time, int tick, List<SeenSnake> snakes, @Nullable List<CoinView> coins) {

  /**
   * @param heading in radians, clockwise from the right
   * @param wanted where the player wants to go, in degrees
   * @param waiting the ticks until the snake appears again, 0 in the arena
   * @param steeredFor the tick named by the last steering that arrived
   * @param margin how many ticks before its time that came
   */
  public record SeenSnake(
      String nickname,
      double x,
      double y,
      double heading,
      int wanted,
      int length,
      int waiting,
      int steeredFor,
      int margin) {}

  public record CoinView(int x, int y) {}

  static SnakesPicture of(PixelSnakes round, boolean withCoins) {
    return new SnakesPicture(
        round.now().toEpochMilli(),
        round.tick(),
        round.snakes().stream().map(SnakesPicture::seen).toList(),
        withCoins ? coinsOf(round) : null);
  }

  private static List<CoinView> coinsOf(PixelSnakes round) {
    return round.coins().stream()
        .map(coin -> new CoinView((int) coin.x(), (int) coin.y()))
        .toList();
  }

  private static SeenSnake seen(Snake snake) {
    Spot head = snake.inArena() ? snake.head() : new Spot(0, 0);
    return new SeenSnake(
        snake.player().value(),
        head.x(),
        head.y(),
        snake.heading(),
        snake.wanted(),
        snake.length(),
        snake.waiting(),
        snake.steeredFor(),
        snake.margin());
  }
}
