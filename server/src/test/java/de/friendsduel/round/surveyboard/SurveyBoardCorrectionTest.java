package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardAnswerAccepted;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardPotWon;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardCorrection;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSlot;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class SurveyBoardCorrectionTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-03T20:00:00Z");
  private static final Instant TEAM_PLAY = START.plusSeconds(13);
  private static final Instant THIRD_STRIKE = TEAM_PLAY.plusSeconds(30);
  private static final Instant STEALING = THIRD_STRIKE.plusSeconds(3);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname CEM = new Nickname("Cem");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Nickname ROOM_ADMIN = new Nickname("Zoe");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, CARLA), Team.BLUE, List.of(CEM, DORA));

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());
  private int questions = 2;

  @Test
  void strikeForMorgenkaffeeAcceptedWithSlot3RevealsKaffeeKochenIntoThePotAndTakesTheStrikeBack() {
    SurveyBoard benStruck =
        handled(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));
    assertThat(viewOf(benStruck).slots().get(2).revealed()).isFalse();
    assertThat(viewOf(benStruck).strikes()).isEqualTo(1);
    Instant accepted = TEAM_PLAY.plusSeconds(1);

    RoundStep<SurveyBoard> step = surveyBoard.handle(benStruck, acceptance(3, accepted));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardAnswerAccepted("Ben", 3)),
            new ForEveryone(new SurveyBoardRevealed(3, true)));
    SurveyBoardView view = viewOf(step.state());
    assertThat(view.slots().get(2))
        .isEqualTo(new SurveyBoardSlot(3, true, true, "Kaffee kochen", 17));
    assertThat(view.pot()).isEqualTo(48);
    assertThat(view.strikes()).isZero();
    assertThat(view.lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Ben", "Morgenkaffee", SurveyBoardOutcome.ACCEPTED, 3, "Kaffee kochen", 17));
    SurveyBoard carlaAtTurn = handled(step.state(), new WakeUp(accepted.plusSeconds(3)));
    assertThat(viewOf(carlaAtTurn).actor()).isEqualTo("Carla");
    assertThat(viewOf(carlaAtTurn).strikes()).isZero();
  }

  @Test
  void thirdStrikeOfBenAcceptedWhileBlueStealsEndsStealingWithoutJudgingSuggestions() {
    SurveyBoard twoStrikes = redWithTwoStrikesAnd39InThePot();
    SurveyBoard blueSteals = judged(twoStrikes, answer(BEN, "Bügeln", THIRD_STRIKE));
    assertThat(viewOf(blueSteals).phase()).isEqualTo(SurveyBoardPhase.STEALING);
    SurveyBoard suggested = handled(blueSteals, suggestion(DORA, "Handy", STEALING.plusSeconds(2)));
    Instant accepted = STEALING.plusSeconds(7);

    SurveyBoard verdict = handled(suggested, acceptance(3, accepted));

    SurveyBoard carlaAtTurn = handled(verdict, new WakeUp(accepted.plusSeconds(3)));
    SurveyBoardView view = viewOf(carlaAtTurn);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.TEAM_TURN);
    assertThat(view.stealingTeam()).isNull();
    assertThat(view.controlTeam()).isEqualTo(Team.RED);
    assertThat(view.strikes()).isEqualTo(2);
    assertThat(view.actor()).isEqualTo("Carla");
    assertThat(view.pot()).isEqualTo(56);
    assertThat(view.slots().get(3).revealed()).isFalse();
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(surveyBoard.allows(carlaAtTurn, DORA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void failedStealOfCemAcceptedDuringTheResolutionGivesBlueThePotWithHisAnswerAndRedNothing() {
    SurveyBoard blueSteals = blueStealingWith39InThePot();
    Instant cemSubmits = STEALING.plusSeconds(20);
    SurveyBoard resolution = judged(blueSteals, answer(CEM, "Fenster putzen", cemSubmits));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(resolution).roundPoints()).isEqualTo(Map.of(Team.RED, 39, Team.BLUE, 0));

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(resolution, acceptance(3, cemSubmits.plusSeconds(4)));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardAnswerAccepted("Cem", 3)),
            new ForEveryone(new SurveyBoardRevealed(3, true)),
            new ForEveryone(new SurveyBoardPotWon(Team.BLUE, 56)));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 56));
  }

  @Test
  void missOfCemInTheDuelAcceptedWithSlot2CountsAsHitOnSlot2AndAnnaCountersAgainstSlot2() {
    SurveyBoard cemAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(CEM, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard annaCounters =
        judged(cemAnswers, answer(CEM, "Fahrrad fahren", START.plusSeconds(8)));
    assertThat(viewOf(annaCounters).actor()).isEqualTo("Anna");
    assertThat(viewOf(annaCounters).rankToBeat()).isNull();
    Instant accepted = START.plusSeconds(12);

    SurveyBoard verdict = handled(annaCounters, acceptance(2, accepted));

    assertThat(viewOf(verdict).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Cem", "Fahrrad fahren", SurveyBoardOutcome.ACCEPTED, 2, "Toilette", 22));
    SurveyBoard annaCountersSlot2 = handled(verdict, new WakeUp(accepted.plusSeconds(3)));
    SurveyBoardView view = viewOf(annaCountersSlot2);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(view.actor()).isEqualTo("Anna");
    assertThat(view.rankToBeat()).isEqualTo(2);
    assertThat(view.slots().get(1).revealed()).isTrue();
  }

  @Test
  void roomAdminSeesBensNameHisTypedAnswerAndTheNumbersOfTheSlotsHiddenThenButNoHiddenAnswer() {
    SurveyBoard benStruck =
        handled(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));

    SurveyBoardView view = surveyBoard.viewFor(benStruck, new Viewer.Player(ROOM_ADMIN, Team.RED));

    assertThat(view.correction())
        .isEqualTo(new SurveyBoardCorrection("Ben", "Morgenkaffee", List.of(2, 3, 4, 5, 6)));
    String received = JSON.writeValueAsString(view);
    for (CatalogAnswer hidden : MorningQuestion.BOARD.subList(1, MorningQuestion.BOARD.size())) {
      assertThat(received).doesNotContain(hidden.text());
      assertThat(received).doesNotContain("\"points\":" + hidden.points());
    }
  }

  @Test
  void acceptingIsAllowedAfterAnAnswerWasJudgedWrongAndAlsoWhileTheNextPlayerIsAtTurn() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();
    assertThat(surveyBoard.allows(benAtTurn, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();

    SurveyBoard benStruck = handled(benAtTurn, answer(BEN, "Morgenkaffee", TEAM_PLAY));

    assertThat(surveyBoard.allows(benStruck, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();
    SurveyBoard carlaAtTurn = handled(benStruck, new WakeUp(TEAM_PLAY.plusSeconds(3)));
    assertThat(surveyBoard.allows(carlaAtTurn, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();
  }

  @Test
  void afterCarlasAnswerWasJudgedBensAnswerCanNoLongerBeAccepted() {
    SurveyBoard carlaAtTurn =
        judged(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));

    SurveyBoard carlaJudged =
        handled(carlaAtTurn, answer(CARLA, "Duschen", TEAM_PLAY.plusSeconds(10)));

    assertThat(surveyBoard.allows(carlaJudged, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
    assertThat(viewOf(carlaJudged).correction()).isNull();
  }

  @Test
  void carlaTypingAnAlreadyRevealedAnswerIsNotJudgedSoBensAnswerCanStillBeAccepted() {
    SurveyBoard carlaAtTurn =
        judged(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));

    SurveyBoard alreadyRevealed =
        handled(carlaAtTurn, answer(CARLA, "Schlummertaste", TEAM_PLAY.plusSeconds(10)));

    assertThat(viewOf(alreadyRevealed).lastResult().outcome())
        .isEqualTo(SurveyBoardOutcome.ALREADY_REVEALED);
    assertThat(surveyBoard.allows(alreadyRevealed, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();
    assertThat(viewOf(alreadyRevealed).correction()).isEqualTo(viewOf(carlaAtTurn).correction());
  }

  @Test
  void whenBensTimeRunsOutWithoutInputThereIsNoAnswerToAccept() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();

    SurveyBoard benTimedOut = handled(benAtTurn, new TimeUp(TEAM_PLAY.plusSeconds(40)));

    assertThat(viewOf(benTimedOut).lastResult().outcome()).isEqualTo(SurveyBoardOutcome.TIME_UP);
    assertThat(surveyBoard.allows(benTimedOut, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
    assertThat(viewOf(benTimedOut).correction()).isNull();
  }

  @Test
  void whenTheBuzzTimeRunsOutAfterBothMissedInTheDuelAnnasAnswerCanNoLongerBeAccepted() {
    SurveyBoard cemAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(CEM, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard annaCounters =
        judged(cemAnswers, answer(CEM, "Fahrrad fahren", START.plusSeconds(8)));
    SurveyBoard buzzingAgain =
        judged(annaCounters, answer(ANNA, "Zeitung lesen", START.plusSeconds(12)));
    assertThat(viewOf(buzzingAgain).phase()).isEqualTo(SurveyBoardPhase.BUZZING);
    assertThat(surveyBoard.allows(buzzingAgain, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();

    SurveyBoard drawn = handled(buzzingAgain, new TimeUp(START.plusSeconds(30)));

    assertThat(viewOf(drawn).phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(surveyBoard.allows(drawn, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void whenTheNextQuestionBeginsTheFailedStealOfCemCanNoLongerBeAccepted() {
    SurveyBoard resolution =
        judged(
            blueStealingWith39InThePot(), answer(CEM, "Fenster putzen", STEALING.plusSeconds(20)));
    assertThat(surveyBoard.allows(resolution, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();

    SurveyBoard nextQuestion = resolvedUntil(resolution, SurveyBoardPhase.INTRO);

    assertThat(viewOf(nextQuestion).questionNumber()).isEqualTo(2);
    assertThat(surveyBoard.allows(nextQuestion, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void
      failedStealInTheLastQuestionCanBeAcceptedUntilTheEndOfTheResolutionButNotOnceTheRoundIsOver() {
    questions = 1;
    SurveyBoard resolution =
        judged(
            blueStealingWith39InThePot(), answer(CEM, "Fenster putzen", STEALING.plusSeconds(20)));
    SurveyBoard lastStep = resolvedUntil(resolution, SurveyBoardPhase.REVEAL);
    while (viewOf(lastStep).slots().stream().anyMatch(slot -> !slot.revealed())) {
      lastStep = handled(lastStep, new WakeUp(surveyBoard.wakeUpAt(lastStep).orElseThrow()));
    }
    assertThat(surveyBoard.allows(lastStep, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isTrue();

    SurveyBoard over = handled(lastStep, new WakeUp(surveyBoard.wakeUpAt(lastStep).orElseThrow()));

    assertThat(surveyBoard.pointsOnceOver(over)).contains(Map.of(Team.RED, 39));
    assertThat(surveyBoard.allows(over, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void theResultOfAQuestionEndsWithTheLastUncoveredAnswerAndNotBefore() {
    questions = 1;
    SurveyBoard resolution =
        judged(
            blueStealingWith39InThePot(), answer(CEM, "Fenster putzen", STEALING.plusSeconds(20)));
    SurveyBoard lastStep = resolvedUntil(resolution, SurveyBoardPhase.REVEAL);
    assertThat(surveyBoard.resultEndsAt(lastStep)).isEmpty();
    while (viewOf(lastStep).slots().stream().anyMatch(slot -> !slot.revealed())) {
      lastStep = handled(lastStep, new WakeUp(surveyBoard.wakeUpAt(lastStep).orElseThrow()));
    }

    assertThat(surveyBoard.resultEndsAt(lastStep)).isEqualTo(surveyBoard.wakeUpAt(lastStep));
  }

  @Test
  void acceptingBensAnswerWithSlot1WhichWasAlreadyRevealedIsRejected() {
    SurveyBoard benStruck =
        handled(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));

    assertThatThrownBy(() ->
            surveyBoard.checkInput(
                benStruck, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER, new RoundInput(null, 1)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieser Platz war nicht verdeckt.");
    surveyBoard.checkInput(
        benStruck, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER, new RoundInput(null, 3));
  }

  @Test
  void acceptingWithoutASlotNumberIsRejected() {
    SurveyBoard benStruck =
        handled(redInControlAfterAnnaFoundTheTopAnswer(), answer(BEN, "Morgenkaffee", TEAM_PLAY));

    assertThatThrownBy(() ->
            surveyBoard.checkInput(
                benStruck, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte wähle einen Platz.");
  }

  @Test
  void suggestionOfDoraJudgedWrongWhenTheStealTimeRanOutCanBeAcceptedAndBlueWinsThePot() {
    SurveyBoard suggested =
        handled(
            blueStealingWith39InThePot(),
            suggestion(DORA, "Fenster putzen", STEALING.plusSeconds(5)));
    Instant timeUp = STEALING.plusSeconds(60);
    SurveyBoard redKeeps = handled(suggested, new TimeUp(timeUp));
    assertThat(viewOf(redKeeps).roundPoints()).isEqualTo(Map.of(Team.RED, 39, Team.BLUE, 0));

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(redKeeps, acceptance(3, timeUp.plusSeconds(1)));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardAnswerAccepted("Dora", 3)),
            new ForEveryone(new SurveyBoardRevealed(3, true)),
            new ForEveryone(new SurveyBoardPotWon(Team.BLUE, 56)));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 56));
  }

  @Test
  void whenBenIsRemovedWhileBlueStealsAfterHisThirdStrikeHisAnswerCanNoLongerBeAccepted() {
    SurveyBoard blueSteals = blueStealingWith39InThePot();

    SurveyBoard withoutBen = handled(blueSteals, new PlayerLeft(BEN, STEALING.plusSeconds(5)));

    assertThat(surveyBoard.allows(withoutBen, ROOM_ADMIN, RoundAction.ACCEPT_ANSWER)).isFalse();
    assertThat(viewOf(withoutBen).phase()).isEqualTo(SurveyBoardPhase.STEALING);
  }

  private SurveyBoard resolvedUntil(SurveyBoard resolution, SurveyBoardPhase phase) {
    SurveyBoard state = resolution;
    while (viewOf(state).phase() != phase) {
      state = handled(state, new WakeUp(surveyBoard.wakeUpAt(state).orElseThrow()));
    }
    return state;
  }

  private SurveyBoard blueStealingWith39InThePot() {
    SurveyBoard stealing =
        judged(redWithTwoStrikesAnd39InThePot(), answer(BEN, "Bügeln", THIRD_STRIKE));
    assertThat(viewOf(stealing).phase()).isEqualTo(SurveyBoardPhase.STEALING);
    return stealing;
  }

  private SurveyBoard redWithTwoStrikesAnd39InThePot() {
    SurveyBoard state = redInControlAfterAnnaFoundTheTopAnswer();
    Instant at = TEAM_PLAY;
    for (String text : List.of("Zähneputzen", "Fahrrad fahren", "Zeitung lesen")) {
      state = judged(state, answer(new Nickname(viewOf(state).actor()), text, at));
      at = at.plusSeconds(10);
    }
    SurveyBoardView view = viewOf(state);
    assertThat(view.actor()).isEqualTo("Ben");
    assertThat(view.strikes()).isEqualTo(2);
    assertThat(view.pot()).isEqualTo(39);
    return state;
  }

  private SurveyBoard redInControlAfterAnnaFoundTheTopAnswer() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard benAtTurn =
        judged(annaAnswers, answer(ANNA, "Schlummertaste", START.plusSeconds(10)));
    assertThat(viewOf(benAtTurn).actor()).isEqualTo("Ben");
    return benAtTurn;
  }

  private SurveyBoard buzzingForTheMorningQuestion() {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"));
    return handled(
        surveyBoard.start(settings(), new RoundStart(TEAMS, START, 1)),
        new WakeUp(START.plusSeconds(3)));
  }

  private SurveyBoard judged(SurveyBoard state, PlayerActed answer) {
    return handled(handled(state, answer), new WakeUp(answer.at().plusSeconds(3)));
  }

  private static PlayerActed answer(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  private static PlayerActed suggestion(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(text, null), at);
  }

  private static PlayerActed acceptance(int position, Instant at) {
    return new PlayerActed(
        ROOM_ADMIN, RoundAction.ACCEPT_ANSWER, new RoundInput(null, position), at);
  }

  private SurveyBoard handled(SurveyBoard state, RoundEvent event) {
    return surveyBoard.handle(state, event).state();
  }

  private SurveyBoardView viewOf(SurveyBoard state) {
    return surveyBoard.viewFor(state, new Viewer.Spectator());
  }

  private SurveyBoardSettings settings() {
    return new SurveyBoardSettings(questions, null, null, null, 15, 25, 40, 60, true);
  }

  private static CatalogQuestion laterQuestion(String id) {
    return new CatalogQuestion(id, "alltag-leute", "Frage " + id, MorningQuestion.BOARD);
  }
}
