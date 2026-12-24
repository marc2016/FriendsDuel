package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SurveyBoardBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BYTE = new Nickname("Byte");

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());

  private SurveyBoard started() {
    catalog.offers(MorningQuestion.QUESTION);
    return surveyBoard.start(
        surveyBoard.defaultSettings(),
        new RoundStart(Map.of(Team.RED, List.of(BYTE), Team.BLUE, List.of(ANNA)), START, 1));
  }

  private BotMove moveOfByte(SurveyBoard state, FakeBotMind mind) {
    return surveyBoard.thinkingBotMove(state, BYTE, BotLevel.QUIZ_ACE, mind).orElseThrow();
  }

  private SurveyBoard afterTheMoveOfByte(SurveyBoard state, FakeBotMind mind) {
    BotMove move = moveOfByte(state, mind);
    assertThat(surveyBoard.allows(state, BYTE, move.action())).isTrue();
    surveyBoard.checkInput(state, BYTE, move.action(), move.input());
    SurveyBoard next =
        surveyBoard
            .handle(state, new PlayerActed(BYTE, move.action(), move.input(), move.at()))
            .state();
    return goneOn(next);
  }

  private SurveyBoard goneOn(SurveyBoard state) {
    return surveyBoard
        .wakeUpAt(state)
        .map(at -> surveyBoard.handle(state, new WakeUp(at)).state())
        .orElse(state);
  }

  @Test
  void aThinkingBotGoesThroughTheIdeasOfTheModelAndLeavesOutWhatWasTried() {
    FakeBotMind mind =
        FakeBotMind.answering(
            question -> "1. Schlummertaste\n2. Gähnen\n3. Wecker ausmachen\n4. Duschen");
    SurveyBoard state = goneOn(started());

    BotMove buzz = moveOfByte(state, mind);
    assertThat(buzz.action()).isEqualTo(RoundAction.BUZZ);
    state = afterTheMoveOfByte(state, mind);
    assertThat(moveOfByte(state, mind).input().text()).isEqualTo("Schlummertaste");
    state = afterTheMoveOfByte(state, mind);
    assertThat(moveOfByte(state, mind).input().text()).isEqualTo("Gähnen");
    state = afterTheMoveOfByte(state, mind);
    assertThat(moveOfByte(state, mind).input().text()).isEqualTo("Duschen");

    assertThat(mind.asked().stream().map(question -> question.key()).distinct())
        .singleElement()
        .asString()
        .contains("morgens als Erstes")
        .doesNotContain("Toilette");
  }

  @Test
  void withoutAReplyItAnswersByTheRulesButGivesTheModelTimeFirst() {
    FakeBotMind silent = FakeBotMind.silent();
    SurveyBoard state = afterTheMoveOfByte(goneOn(started()), silent);
    BotMove byRules = surveyBoard.botMove(state, BYTE, BotLevel.QUIZ_ACE).orElseThrow();

    BotMove move = moveOfByte(state, silent);

    assertThat(move.input()).isEqualTo(byRules.input());
    assertThat(move.at()).isAfter(byRules.at());
    assertThat(move.at()).isBefore(surveyBoard.timeLimit(state).orElseThrow().end());
  }
}
