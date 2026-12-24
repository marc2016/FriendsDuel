package de.friendsduel.round.estimationduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class EstimationDuelBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");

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

  @Test
  void aThinkingBotEstimatesWhatTheModelSaysWithoutBeingToldTheNumber() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Etwa 2.500 Meter");

    BotMove move = thinkingMove(mind);

    assertThat(move.input().text()).isEqualTo("2500");
    assertThat(mind.asked().getFirst().key()).contains("Zugspitze").doesNotContain("2962");
  }

  @Test
  void withoutAUsableNumberAThinkingBotEstimatesByTheRulesAfterWaiting() {
    BotMove move = thinkingMove(FakeBotMind.answering(question -> "3 Millionen"));

    assertThat(Long.parseLong(move.input().text())).isBetween(2700L, 3200L);
    assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
  }

  private static BotMove thinkingMove(FakeBotMind mind) {
    var catalog = new PlannedEstimationCatalog();
    catalog.offers(
        new EstimationQuestion(
            "est-1",
            "natur",
            "Wie hoch ist die Zugspitze?",
            2962,
            "Meter",
            "Atlas",
            "2026",
            "leicht"));
    var type = new EstimationDuelRoundType(catalog);
    var bot = new Nickname("Byte");
    var teams = Map.of(Team.RED, List.of(new Nickname("Anna")), Team.BLUE, List.of(bot));
    EstimationDuel state = type.start(type.defaultSettings(), new RoundStart(teams, START, 1));
    BotMove move = type.thinkingBotMove(state, bot, BotLevel.QUIZ_ACE, mind).orElseThrow();
    type.checkInput(state, bot, move.action(), move.input());
    return move;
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
