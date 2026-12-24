package de.friendsduel.round.taprace;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotRounds;
import org.junit.jupiter.api.Test;

class TapRaceBotTest {

  private static final int ROUNDS = 40;

  private final TapRaceRoundType type = new TapRaceRoundType();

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

  @Test
  void botsRunTheRelayToo() {
    var relay = new TapRaceSettings(TapRaceSettings.RELAY, 3, 20);

    assertThat(BotRounds.wonByRed(type, relay, BotLevel.HARD, BotLevel.EASY, ROUNDS))
        .isGreaterThan(ROUNDS * 0.7);
  }
}
