package de.friendsduel.round.quizcake;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.BotRounds;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class QuizCakeBotTest {

  private static final Instant START = Instant.parse("2026-12-27T20:00:00Z");
  private static final Nickname BYTE = new Nickname("Byte");
  private static final Map<Team, List<Nickname>> ALONE =
      Map.of(Team.RED, List.of(BYTE), Team.BLUE, List.of());

  private final QuizCakeRoundType type = new QuizCakeRoundType(new PlannedQuizCatalog(8));

  @Test
  void aBotWishesForATopicAndIsDoneThenChoosesOneAndAnswers() {
    QuizCake state = type.start(type.defaultSettings(), new RoundStart(ALONE, START, 1));

    BotMove wish = moveIn(state);
    assertThat(wish.action()).isEqualTo(RoundAction.SUGGEST);
    state = after(state, wish);
    BotMove done = moveIn(state);
    assertThat(done.action()).isEqualTo(RoundAction.ANSWER);
    state = after(state, done);
    assertThat(state.phase()).isInstanceOf(QuizCakePhase.Choosing.class);
    state = after(state, moveIn(state));
    assertThat(state.phase()).isInstanceOf(QuizCakePhase.Answering.class);
    state = after(state, moveIn(state));
    assertThat(state.phase()).isInstanceOf(QuizCakePhase.Revealing.class);
  }

  @Test
  void aHardBotKnowsTheAnswerMoreOftenThanAnEasyOne() {
    assertThat(rightAnswers(BotLevel.HARD)).isGreaterThan(rightAnswers(BotLevel.MEDIUM));
    assertThat(rightAnswers(BotLevel.MEDIUM)).isGreaterThan(rightAnswers(BotLevel.EASY));
  }

  @Test
  void botsPlayAWholeRoundToTheEnd() {
    assertThat(
            BotRounds.pointsAfter(type, type.defaultSettings(), BotLevel.HARD, BotLevel.HARD, 3)
                .values())
        .anyMatch(points -> points > 0);
  }

  @Test
  void aThinkingBotTakesTheLetterOfTheModelWithoutBeingToldTheRightOne() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Antwort C.");

    BotMove move = thinkingMove(mind);

    assertThat(type.thinkingBotsCanPlay()).isTrue();
    assertThat(move.input().choice()).isEqualTo(2);
    assertThat(mind.asked().getFirst().key()).contains("Frage zu t").contains("D: ");
  }

  @Test
  void withoutALetterInTheReplyAThinkingBotPlaysByTheRulesAfterWaiting() {
    for (String reply : List.of("Keine Ahnung", "E", "")) {
      BotMove move = thinkingMove(FakeBotMind.answering(question -> reply));

      assertThat(move.input().choice()).isBetween(0, 3);
      assertThat(move.at()).isAfterOrEqualTo(asked().at().plus(ThinkingBots.PATIENCE));
    }
  }

  private record Asked(QuizCake state, Instant at) {}

  private Asked asked() {
    var settings = new QuizCakeSettings(4, false, List.of("t0", "t1", "t2"), null, 30, 10);
    QuizCake choosing = type.start(settings, new RoundStart(ALONE, START, 1));
    Instant at = type.timeLimit(choosing).orElseThrow().end();
    return new Asked(type.handle(choosing, new TimeUp(at)).state(), at);
  }

  private BotMove thinkingMove(FakeBotMind mind) {
    QuizCake state = asked().state();
    BotMove move = type.thinkingBotMove(state, BYTE, BotLevel.QUIZ_ACE, mind).orElseThrow();
    type.checkInput(state, BYTE, move.action(), move.input());
    return move;
  }

  private BotMove moveIn(QuizCake state) {
    BotMove move = type.botMove(state, BYTE, BotLevel.MEDIUM).orElseThrow();
    type.checkInput(state, BYTE, move.action(), move.input());
    return move;
  }

  private QuizCake after(QuizCake state, BotMove move) {
    return type.handle(state, new PlayerActed(BYTE, move.action(), move.input(), move.at()))
        .state();
  }

  private long rightAnswers(BotLevel level) {
    QuizCake state = asked().state();
    long right = 0;
    for (int question = 0; question < 500; question++) {
      BotDice dice = BotDice.of(level, START.plusSeconds(question * 41L));
      if (QuizCakeBot.optionByTheRules(state, dice) == state.rightOption()) {
        right++;
      }
    }
    return right;
  }
}
