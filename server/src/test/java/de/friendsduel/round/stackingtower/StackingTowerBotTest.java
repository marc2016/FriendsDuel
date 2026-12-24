package de.friendsduel.round.stackingtower;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotRounds;
import org.junit.jupiter.api.Test;

class StackingTowerBotTest {

  private static final int ROUNDS = 40;

  private final StackingTowerRoundType type = new StackingTowerRoundType();

  @Test
  void aStrongerBotWinsMoreOften() {
    var settings = type.defaultSettings();

    assertThat(BotRounds.wonByRed(type, settings, BotLevel.HARD, BotLevel.EASY, ROUNDS))
        .isGreaterThan(ROUNDS * 0.7);
    assertThat(BotRounds.wonByRed(type, settings, BotLevel.MEDIUM, BotLevel.EASY, ROUNDS))
        .isGreaterThan(ROUNDS * 0.55);
    assertThat(BotRounds.wonByRed(type, settings, BotLevel.EASY, BotLevel.HARD, ROUNDS))
        .isLessThan(ROUNDS * 0.3);
  }
}
