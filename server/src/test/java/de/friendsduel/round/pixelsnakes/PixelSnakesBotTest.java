package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotRounds;
import org.junit.jupiter.api.Test;

class PixelSnakesBotTest {

  private static final int ROUNDS = 40;

  private static final PixelSnakesSettings SHORT = new PixelSnakesSettings(60, 20, 5);

  private final PixelSnakesRoundType type = new PixelSnakesRoundType();

  @Test
  void aStrongerBotWinsMoreOften() {
    var settings = SHORT;

    assertThat(BotRounds.wonByRed(type, settings, BotLevel.HARD, BotLevel.EASY, ROUNDS))
        .isGreaterThan(ROUNDS * 0.7);
    assertThat(BotRounds.wonByRed(type, settings, BotLevel.MEDIUM, BotLevel.EASY, ROUNDS))
        .isGreaterThan(ROUNDS * 0.55);
    assertThat(BotRounds.wonByRed(type, settings, BotLevel.EASY, BotLevel.HARD, ROUNDS))
        .isLessThan(ROUNDS * 0.3);
  }

  @Test
  void snakesOfBotsGrow() {
    double total = 0;
    for (int seed = 0; seed < ROUNDS; seed++) {
      PixelSnakes over =
          BotRounds.playedToTheEnd(type, SHORT, BotLevel.MEDIUM, BotLevel.MEDIUM, seed);
      total += over.snakes().stream().mapToInt(Snake::length).average().orElse(0);
    }

    System.out.printf("Average length of a medium bot: %.1f%n", total / ROUNDS);
    assertThat(total / ROUNDS).isGreaterThan(6);
  }
}
