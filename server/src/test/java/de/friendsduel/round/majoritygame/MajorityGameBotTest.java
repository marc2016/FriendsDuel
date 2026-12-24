package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class MajorityGameBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");

  private static List<BotMove> movesOf20Bots(FakeBotMind mind) {
    var catalog = new PlannedMajorityCatalog();
    catalog.offers(FridgeQuestion.QUESTION);
    var type = new MajorityGameRoundType(catalog);
    List<Nickname> bots =
        IntStream.range(0, 20).mapToObj(number -> new Nickname("Bot" + number)).toList();
    MajorityGame state =
        type.start(
            type.defaultSettings(),
            new RoundStart(Map.of(Team.RED, bots, Team.BLUE, List.of()), START, 1));
    return bots.stream()
        .map(bot -> {
          BotMove move = type.thinkingBotMove(state, bot, BotLevel.JOKER, mind).orElseThrow();
          type.checkInput(state, bot, move.action(), move.input());
          return move;
        })
        .toList();
  }

  @Test
  void thinkingBotsSpreadOverTheIdeasOfTheModelAndPreferTheFirst() {
    FakeBotMind mind = FakeBotMind.answering(question -> "1. Senf\n2. Marmelade\n3. Saft");

    List<String> answers = movesOf20Bots(mind).stream().map(move -> move.input().text()).toList();

    assertThat(answers).contains("Senf", "Marmelade").isSubsetOf("Senf", "Marmelade", "Saft");
    assertThat(answers.stream().filter("Senf"::equals).count()).isGreaterThan(7);
    assertThat(mind.asked().stream().map(question -> question.key()).distinct()).hasSize(1);
    assertThat(mind.asked().getFirst().key()).doesNotContain("Milch");
  }

  @Test
  void withoutAReplyTheyAnswerByTheRulesAfterWaiting() {
    assertThat(movesOf20Bots(FakeBotMind.silent()))
        .allSatisfy(move -> {
          assertThat(FridgeQuestion.LIKELY_ANSWERS)
              .anyMatch(likely -> likely.text().equals(move.input().text()));
          assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
        });
  }
}
