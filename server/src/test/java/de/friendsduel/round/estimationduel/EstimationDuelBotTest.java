package de.friendsduel.round.estimationduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotDice;
import org.junit.jupiter.api.Test;

class EstimationDuelBotTest {

  @Test
  void aHardBotEstimatesCloserThanAnEasyOne() {
    assertThat(averageMiss(BotLevel.HARD)).isLessThan(averageMiss(BotLevel.MEDIUM));
    assertThat(averageMiss(BotLevel.MEDIUM)).isLessThan(averageMiss(BotLevel.EASY));
  }

  @Test
  void anEstimateIsNeverBelowZero() {
    for (int question = 0; question < 200; question++) {
      assertThat(
              EstimationDuelBot.estimateOf(3, BotLevel.EASY, BotDice.of(BotLevel.EASY, question)))
          .isNotNegative();
    }
  }

  private static double averageMiss(BotLevel level) {
    long answer = 2962;
    double total = 0;
    for (int question = 0; question < 500; question++) {
      long estimate = EstimationDuelBot.estimateOf(answer, level, BotDice.of(level, question));
      total += Math.abs(estimate - answer);
    }
    return total / 500;
  }
}
