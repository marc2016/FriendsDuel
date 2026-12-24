package de.friendsduel.round.hotpotato;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotRounds;
import org.junit.jupiter.api.Test;

class HotPotatoBotTest {

  private static final int ROUNDS = 40;

  private final HotPotatoRoundType type = new HotPotatoRoundType();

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
