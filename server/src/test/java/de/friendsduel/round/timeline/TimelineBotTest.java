package de.friendsduel.round.timeline;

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
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class TimelineBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname BYTE = new Nickname("Byte");

  private final TimelineRoundType type =
      new TimelineRoundType(new PlannedTimelineCatalog(1900, 1980, 1950, 1920, 2000));
  private final Timeline state =
      type.start(
          new TimelineSettings(4, null, null, 30, 15, 10, 5),
          new RoundStart(Map.of(Team.RED, List.of(BYTE), Team.BLUE, List.of()), START, 1));

  @Test
  void aBotShowsItsTipFirstAndLogsTheSameGapInAMomentLater() {
    BotMove tip = type.botMove(state, BYTE, BotLevel.MEDIUM).orElseThrow();
    assertThat(tip.action()).isEqualTo(RoundAction.SUGGEST);

    Timeline tipped =
        type.handle(state, new PlayerActed(BYTE, tip.action(), tip.input(), tip.at())).state();
    BotMove lock = type.botMove(tipped, BYTE, BotLevel.MEDIUM).orElseThrow();

    assertThat(lock.action()).isEqualTo(RoundAction.ANSWER);
    assertThat(lock.input()).isEqualTo(tip.input());
    assertThat(lock.at()).isAfter(tip.at()).isBefore(START.plusSeconds(30));
  }

  @Test
  void aHardBotFindsTheRightGapMoreOftenThanAnEasyOne() {
    assertThat(rightGaps(BotLevel.HARD)).isGreaterThan(rightGaps(BotLevel.MEDIUM));
    assertThat(rightGaps(BotLevel.MEDIUM)).isGreaterThan(rightGaps(BotLevel.EASY));
  }

  @Test
  void botsPlayAWholeRoundToTheEnd() {
    var settings = new TimelineSettings(4, null, null, 30, 15, 10, 5);

    assertThat(BotRounds.pointsAfter(type, settings, BotLevel.HARD, BotLevel.HARD, 3).values())
        .anyMatch(points -> points > 0);
  }

  @Test
  void aThinkingBotChoosesTheGapTheModelNamesWithoutBeingToldTheYear() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Lücke 2.");

    BotMove move = thinkingMove(mind);

    assertThat(type.thinkingBotsCanPlay()).isTrue();
    assertThat(move.input().choice()).isEqualTo(1);
    assertThat(mind.asked().getFirst().key()).contains("1950").doesNotContain("1900");
  }

  @Test
  void withoutAnOpenGapInTheReplyAThinkingBotPlaysByTheRulesAfterWaiting() {
    for (String reply : List.of("Keine Ahnung", "7", "0", "Im Jahr 1900")) {
      BotMove move = thinkingMove(FakeBotMind.answering(question -> reply));

      assertThat(move.input().choice()).isIn(0, 1);
      assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
    }
  }

  private BotMove thinkingMove(FakeBotMind mind) {
    BotMove move = type.thinkingBotMove(state, BYTE, BotLevel.QUIZ_ACE, mind).orElseThrow();
    type.checkInput(state, BYTE, move.action(), move.input());
    return move;
  }

  private long rightGaps(BotLevel level) {
    long right = 0;
    for (int card = 0; card < 500; card++) {
      if (state.fits(
          TimelineBot.gapByTheRules(state, BotDice.of(level, START.plusSeconds(card * 41L))))) {
        right++;
      }
    }
    return right;
  }
}
