package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardPotWon;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardStruck;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSlot;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class SurveyBoardTeamPlayTest {

  private static final Instant START = Instant.parse("2026-12-03T20:00:00Z");
  private static final Instant TEAM_PLAY = START.plusSeconds(13);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname CEM = new Nickname("Cem");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, CARLA), Team.BLUE, List.of(CEM, DORA));

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());

  @Test
  void teamPlayGoesRoundTheControlTeamStartingAfterThePlayerWhoWasInFront() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();
    assertThat(viewOf(benAtTurn).actor()).isEqualTo("Ben");

    SurveyBoard carlaAtTurn = judged(benAtTurn, answer(BEN, "Fahrrad fahren", TEAM_PLAY));
    assertThat(viewOf(carlaAtTurn).actor()).isEqualTo("Carla");
    SurveyBoard annaAtTurn =
        judged(carlaAtTurn, answer(CARLA, "Kaffee", TEAM_PLAY.plusSeconds(10)));

    assertThat(viewOf(annaAtTurn).actor()).isEqualTo("Anna");
    assertThat(surveyBoard.allows(annaAtTurn, ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void hitRevealsTheAnswerAndPutsItsPointsIntoThePot() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();
    assertThat(viewOf(benAtTurn).pot()).isEqualTo(31);

    SurveyBoard verdict = handled(benAtTurn, answer(BEN, "Zähneputzen", TEAM_PLAY));

    assertThat(viewOf(verdict).slots().get(4))
        .isEqualTo(new SurveyBoardSlot(5, true, true, "Zähne putzen", 8));
    assertThat(viewOf(verdict).pot()).isEqualTo(39);
  }

  @Test
  void wrongAnswerIsAStrikeEveryoneSeesWithTheInputAndTheNextPlayerIsAtTurn() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();
    assertThat(viewOf(benAtTurn).strikes()).isZero();

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(benAtTurn, answer(BEN, "Fahrrad fahren", TEAM_PLAY));

    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardStruck(Team.RED, 1)));
    SurveyBoardView view = viewOf(step.state());
    assertThat(view.strikes()).isEqualTo(1);
    assertThat(view.lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Ben", "Fahrrad fahren", SurveyBoardOutcome.STRIKE, null, null, null));
    SurveyBoard next = handled(step.state(), new WakeUp(TEAM_PLAY.plusSeconds(3)));
    assertThat(surveyBoard.allows(next, CARLA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void strikeNamesBlueWhenBlueIsInControl() {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"), laterQuestion("q3"));
    SurveyBoard buzzing =
        handled(
            surveyBoard.start(settings(1, true), new RoundStart(TEAMS, START, 1)),
            new WakeUp(START.plusSeconds(3)));
    SurveyBoard cemAnswers =
        handled(
            buzzing,
            new PlayerActed(CEM, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard blueInControl =
        judged(cemAnswers, answer(CEM, "Schlummertaste", START.plusSeconds(10)));
    assertThat(viewOf(blueInControl).controlTeam()).isEqualTo(Team.BLUE);
    Nickname actor = new Nickname(viewOf(blueInControl).actor());

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(blueInControl, answer(actor, "Fahrrad fahren", TEAM_PLAY));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardStruck(Team.BLUE, 1)));
  }

  @Test
  void turnTimeRunningOutWithoutAnAnswerIsAStrikeAndTheNextPlayerIsAtTurn() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();
    Instant timeUp = TEAM_PLAY.plusSeconds(40);
    assertThat(surveyBoard.timeLimit(benAtTurn)).contains(new TimeLimit(TEAM_PLAY, timeUp));

    RoundStep<SurveyBoard> step = surveyBoard.handle(benAtTurn, new TimeUp(timeUp));

    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardStruck(Team.RED, 1)));
    SurveyBoardView view = viewOf(step.state());
    assertThat(view.strikes()).isEqualTo(1);
    assertThat(view.lastResult())
        .isEqualTo(
            new SurveyBoardResult("Ben", null, SurveyBoardOutcome.TIME_UP, null, null, null));
    SurveyBoard next = handled(step.state(), new WakeUp(timeUp.plusSeconds(3)));
    assertThat(viewOf(next).actor()).isEqualTo("Carla");
    assertThat(surveyBoard.allows(next, CARLA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void alreadyRevealedAnswerIsShownAsSuchWithoutAStrikeAndTheSamePlayerStaysAtTurnInTheSameTime() {
    SurveyBoard benAtTurn = redInControlAfterAnnaRevealedKaffeeKochen();

    RoundStep<SurveyBoard> step = surveyBoard.handle(benAtTurn, answer(BEN, "Kaffee", TEAM_PLAY));

    assertThat(step.effects()).isEmpty();
    SurveyBoard stillBen = step.state();
    assertThat(viewOf(stillBen).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Ben", "Kaffee", SurveyBoardOutcome.ALREADY_REVEALED, 3, null, null));
    assertThat(viewOf(stillBen).strikes()).isZero();
    assertThat(surveyBoard.allows(stillBen, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.timeLimit(stillBen)).isEqualTo(surveyBoard.timeLimit(benAtTurn));
  }

  @Test
  void aTeamOfOnePlayerHasThatPlayerAtTurnAgainAfterEachAnswer() {
    catalog.offers(MorningQuestion.QUESTION);
    SurveyBoard buzzing =
        handled(
            surveyBoard.start(
                settings(1, true),
                new RoundStart(
                    Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CEM)), START, 1)),
            new WakeUp(START.plusSeconds(3)));
    SurveyBoard cemAnswers =
        handled(
            buzzing,
            new PlayerActed(CEM, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard cemAtTurn =
        judged(cemAnswers, answer(CEM, "Schlummertaste", START.plusSeconds(10)));
    assertThat(viewOf(cemAtTurn).controlTeam()).isEqualTo(Team.BLUE);
    assertThat(viewOf(cemAtTurn).actor()).isEqualTo("Cem");

    SurveyBoard afterAnswer = judged(cemAtTurn, answer(CEM, "Fahrrad fahren", TEAM_PLAY));

    assertThat(viewOf(afterAnswer).actor()).isEqualTo("Cem");
    assertThat(surveyBoard.allows(afterAnswer, CEM, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void onlyThePlayerAtTurnMayAnswer() {
    SurveyBoard benAtTurn = redInControlAfterAnnaFoundTheTopAnswer();

    assertThat(surveyBoard.allows(benAtTurn, CARLA, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(benAtTurn, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(benAtTurn, CEM, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(benAtTurn, BEN, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void revealingTheLastHiddenSlotWinsTheControlTeamTheWholePotAndEndsTheQuestion() {
    SurveyBoard benAtTurn =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(),
            "Klo",
            "Kaffee",
            "Handy",
            "Zähneputzen",
            "Fahrrad fahren",
            "Zeitung lesen");
    SurveyBoardView before = viewOf(benAtTurn);
    assertThat(before.actor()).isEqualTo("Ben");
    assertThat(before.strikes()).isEqualTo(2);
    assertThat(before.slots()).filteredOn(slot -> !slot.revealed()).hasSize(1);
    Instant benAnswers = TEAM_PLAY.plusSeconds(60);

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(benAtTurn, answer(BEN, "unter die Dusche", benAnswers));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardRevealed(6, true)),
            new ForEveryone(new SurveyBoardPotWon(Team.RED, 96)));
    assertThat(viewOf(step.state()).slots().get(5))
        .isEqualTo(new SurveyBoardSlot(6, true, true, "Duschen", 5));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 96, Team.BLUE, 0));
    SurveyBoard ended = handled(step.state(), new WakeUp(benAnswers.plusSeconds(3)));
    assertThat(viewOf(ended).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(ended).pot()).isEqualTo(96);
    assertThat(surveyBoard.timeLimit(ended)).isEmpty();
    assertThat(surveyBoard.allows(ended, CARLA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void afterRedFoundEveryAnswerEveryoneSeesRedAsPotWinnerInTheVerdictAndTheResolution() {
    SurveyBoard benAtTurn =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(),
            "Klo",
            "Kaffee",
            "Handy",
            "Zähneputzen",
            "Fahrrad fahren",
            "Zeitung lesen");
    assertThat(viewOf(benAtTurn).potWinner()).isNull();
    Instant benAnswers = TEAM_PLAY.plusSeconds(60);

    RoundStep<SurveyBoard> step = surveyBoard.handle(benAtTurn, answer(BEN, "Duschen", benAnswers));

    assertThat(step.effects()).contains(new ForEveryone(new SurveyBoardPotWon(Team.RED, 96)));
    assertThat(viewOf(step.state()).potWinner()).isEqualTo(Team.RED);
    SurveyBoard ended = handled(step.state(), new WakeUp(benAnswers.plusSeconds(3)));
    assertThat(viewOf(ended).potWinner()).isEqualTo(Team.RED);
  }

  @Test
  void withStealingSwitchedOffTheThirdStrikeLetsTheControlTeamKeepThePotAndEndsTheQuestion() {
    SurveyBoard benAtTurn =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(settings(1, false)),
            "Zähneputzen",
            "Fahrrad fahren",
            "Zeitung lesen");
    assertThat(viewOf(benAtTurn).actor()).isEqualTo("Ben");
    assertThat(viewOf(benAtTurn).strikes()).isEqualTo(2);
    assertThat(viewOf(benAtTurn).pot()).isEqualTo(39);
    Instant benAnswers = TEAM_PLAY.plusSeconds(40);

    RoundStep<SurveyBoard> step = surveyBoard.handle(benAtTurn, answer(BEN, "Bügeln", benAnswers));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardStruck(Team.RED, 3)),
            new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 39, Team.BLUE, 0));
    SurveyBoard ended = handled(step.state(), new WakeUp(benAnswers.plusSeconds(3)));
    assertThat(viewOf(ended).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(ended).pot()).isEqualTo(39);
    assertThat(viewOf(ended).strikes()).isEqualTo(3);
    for (Nickname player : List.of(ANNA, BEN, CARLA, CEM, DORA)) {
      assertThat(surveyBoard.allows(ended, player, RoundAction.ANSWER)).isFalse();
      assertThat(surveyBoard.allows(ended, player, RoundAction.SUGGEST)).isFalse();
    }
  }

  @Test
  void withStealingSwitchedOffEveryoneSeesRedAsPotWinnerAfterTheThirdStrike() {
    SurveyBoard benAtTurn =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(settings(1, false)),
            "Zähneputzen",
            "Fahrrad fahren",
            "Zeitung lesen");
    Instant benAnswers = TEAM_PLAY.plusSeconds(40);

    RoundStep<SurveyBoard> step = surveyBoard.handle(benAtTurn, answer(BEN, "Bügeln", benAnswers));

    assertThat(step.effects()).contains(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).potWinner()).isEqualTo(Team.RED);
    SurveyBoard ended = handled(step.state(), new WakeUp(benAnswers.plusSeconds(3)));
    assertThat(viewOf(ended).potWinner()).isEqualTo(Team.RED);
  }

  @Test
  void aStrikeThatLeavesRedPlayingNamesNoPotWinner() {
    SurveyBoard carlaAtTurn =
        answeredInTurn(redInControlAfterAnnaFoundTheTopAnswer(), "Zähneputzen");

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(carlaAtTurn, answer(CARLA, "Bügeln", TEAM_PLAY.plusSeconds(20)));

    assertThat(viewOf(step.state()).phase()).isEqualTo(SurveyBoardPhase.VERDICT);
    assertThat(viewOf(step.state()).potWinner()).isNull();
  }

  @Test
  void resolutionRevealsTheRestFromBottomToTopForEveryoneWithoutChangingPotOrPoints() {
    SurveyBoard resolution =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(settings(1, false)),
            "Klo",
            "Kaffee",
            "Zähneputzen",
            "Fahrrad fahren",
            "Zeitung lesen",
            "Bügeln");
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(resolution).roundPoints()).isEqualTo(Map.of(Team.RED, 78, Team.BLUE, 0));
    Instant firstStep = TEAM_PLAY.plusSeconds(53).plusMillis(1200);
    assertThat(surveyBoard.wakeUpAt(resolution)).contains(firstStep);

    RoundStep<SurveyBoard> first = surveyBoard.handle(resolution, new WakeUp(firstStep));

    assertThat(first.effects()).containsExactly(new ForEveryone(new SurveyBoardRevealed(6, false)));
    assertThat(viewOf(first.state()).slots().get(5))
        .isEqualTo(new SurveyBoardSlot(6, true, false, "Duschen", 5));
    assertThat(viewOf(first.state()).slots().get(3).revealed()).isFalse();
    Instant secondStep = firstStep.plusMillis(1200);
    assertThat(surveyBoard.wakeUpAt(first.state())).contains(secondStep);
    RoundStep<SurveyBoard> second = surveyBoard.handle(first.state(), new WakeUp(secondStep));
    assertThat(second.effects())
        .containsExactly(new ForEveryone(new SurveyBoardRevealed(4, false)));
    SurveyBoardView revealedAll = viewOf(second.state());
    assertThat(revealedAll.slots().get(3))
        .isEqualTo(new SurveyBoardSlot(4, true, false, "Aufs Handy schauen", 13));
    assertThat(revealedAll.slots().getFirst())
        .isEqualTo(new SurveyBoardSlot(1, true, true, "Wecker ausmachen", 31));
    assertThat(revealedAll.pot()).isEqualTo(78);
    assertThat(revealedAll.roundPoints()).isEqualTo(Map.of(Team.RED, 78, Team.BLUE, 0));
    assertThat(surveyBoard.wakeUpAt(second.state())).contains(secondStep.plusSeconds(3));
    assertThat(surveyBoard.timeLimit(second.state())).isEmpty();
  }

  @Test
  void whenTheResolutionOfTheFirstOf3QuestionsEndsTheDuelForTheSecondQuestionBegins() {
    SurveyBoard resolution = firstQuestionResolvedWithAllSlotsFound(settings(3, true));
    Instant resolutionEnds = surveyBoard.wakeUpAt(resolution).orElseThrow();

    SurveyBoard intro = handled(resolution, new WakeUp(resolutionEnds));

    SurveyBoardView view = viewOf(intro);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.INTRO);
    assertThat(view.questionNumber()).isEqualTo(2);
    assertThat(view.question()).isEqualTo("Frage q2");
    assertThat(view.slots()).allMatch(slot -> !slot.revealed());
    assertThat(view.pot()).isZero();
    assertThat(view.strikes()).isZero();
    assertThat(view.controlTeam()).isNull();
    assertThat(view.lastResult()).isNull();
    assertThat(view.front()).isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Dora"));
    SurveyBoard buzzing = handled(intro, new WakeUp(resolutionEnds.plusSeconds(3)));
    assertThat(viewOf(buzzing).phase()).isEqualTo(SurveyBoardPhase.BUZZING);
    assertThat(surveyBoard.allows(buzzing, BEN, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.allows(buzzing, DORA, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void whenTheSecondQuestionBeginsTheRoundViewNamesNoPotWinnerAnymore() {
    SurveyBoard resolution = firstQuestionResolvedWithAllSlotsFound(settings(3, true));
    assertThat(viewOf(resolution).potWinner()).isEqualTo(Team.RED);

    SurveyBoard intro =
        handled(resolution, new WakeUp(surveyBoard.wakeUpAt(resolution).orElseThrow()));

    assertThat(viewOf(intro).phase()).isEqualTo(SurveyBoardPhase.INTRO);
    assertThat(viewOf(intro).potWinner()).isNull();
  }

  @Test
  void resolutionSavedBeforePotWinnersWereKnownIsReadWithoutPotWinnerAndPlaysOnToTheNextQuestion() {
    SurveyBoard resolution = firstQuestionResolvedWithAllSlotsFound(settings(3, true));
    String saved = JSON.writeValueAsString(resolution);
    assertThat(saved).contains("\"potWinner\":\"RED\",");

    SurveyBoard restored =
        JSON.readValue(saved.replace("\"potWinner\":\"RED\",", ""), SurveyBoard.class);

    assertThat(viewOf(restored).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(restored).potWinner()).isNull();
    assertThat(viewOf(restored).controlTeam()).isEqualTo(Team.RED);
    SurveyBoard intro = handled(restored, new WakeUp(surveyBoard.wakeUpAt(restored).orElseThrow()));
    assertThat(viewOf(intro).phase()).isEqualTo(SurveyBoardPhase.INTRO);
    assertThat(viewOf(intro).questionNumber()).isEqualTo(2);
  }

  @Test
  void whenTheSecondQuestionBeginsTheRoundViewShowsThePotRedWonAsItsPointsOfThisRoundOnly() {
    SurveyBoard resolution = firstQuestionResolvedWithAllSlotsFound(settings(3, true));

    SurveyBoard secondQuestion =
        handled(resolution, new WakeUp(surveyBoard.wakeUpAt(resolution).orElseThrow()));

    assertThat(viewOf(secondQuestion).roundPoints()).isEqualTo(Map.of(Team.RED, 96, Team.BLUE, 0));
    assertThat(surveyBoard.pointsOnceOver(secondQuestion)).isEmpty();
  }

  @Test
  void whenBothTeamsHaveNoPlayersTheRoundEndsAfterTheIntroWithoutPoints() {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"));
    SurveyBoard intro =
        surveyBoard.start(
            settings(2, true),
            new RoundStart(Map.of(Team.RED, List.of(), Team.BLUE, List.of()), START, 1));

    SurveyBoard afterIntro = handled(intro, new WakeUp(START.plusSeconds(3)));

    assertThat(surveyBoard.pointsOnceOver(afterIntro)).contains(Map.of());
    assertThat(surveyBoard.timeLimit(afterIntro)).isEmpty();
    assertThat(surveyBoard.wakeUpAt(afterIntro)).isEmpty();
  }

  private SurveyBoard firstQuestionResolvedWithAllSlotsFound(SurveyBoardSettings settings) {
    SurveyBoard resolution =
        answeredInTurn(
            redInControlAfterAnnaFoundTheTopAnswer(settings),
            "Klo",
            "Kaffee",
            "Handy",
            "Zähneputzen",
            "Duschen");
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    return resolution;
  }

  @Test
  void afterTheLastQuestionTheRoundEndsWithTheSumOfThePotsEachTeamWon() {
    catalog.offers(
        questionWithPoints("q1", 30, 20, 10),
        questionWithPoints("q2", 40, 25, 15),
        questionWithPoints("q3", 20, 15, 10));
    SurveyBoard first = surveyBoard.start(settings(3, true), new RoundStart(TEAMS, START, 1));

    SurveyBoard second = questionWonAfterBuzzOf(first, ANNA);
    SurveyBoard third = questionWonAfterBuzzOf(second, DORA);
    assertThat(surveyBoard.pointsOnceOver(third)).isEmpty();
    SurveyBoard over = questionWonAfterBuzzOf(third, CARLA);

    assertThat(surveyBoard.pointsOnceOver(over)).contains(Map.of(Team.RED, 105, Team.BLUE, 80));
    assertThat(surveyBoard.wakeUpAt(over)).isEmpty();
    assertThat(surveyBoard.timeLimit(over)).isEmpty();
  }

  @Test
  void roundOf3QuestionsWithOnly2FromTheCatalogEndsAfterPlayingThese2() {
    catalog.offers(questionWithPoints("q1", 30, 20, 10), questionWithPoints("q2", 40, 25, 15));
    SurveyBoard first = surveyBoard.start(settings(3, true), new RoundStart(TEAMS, START, 1));

    SurveyBoard second = questionWonAfterBuzzOf(first, ANNA);
    assertThat(viewOf(second).questionNumber()).isEqualTo(2);
    assertThat(viewOf(second).questionCount()).isEqualTo(2);
    SurveyBoard over = questionWonAfterBuzzOf(second, DORA);

    assertThat(surveyBoard.pointsOnceOver(over)).contains(Map.of(Team.RED, 60, Team.BLUE, 80));
  }

  private SurveyBoard questionWonAfterBuzzOf(SurveyBoard intro, Nickname buzzer) {
    Instant at = surveyBoard.wakeUpAt(intro).orElseThrow();
    SurveyBoard state = handled(intro, new WakeUp(at));
    state = handled(state, new PlayerActed(buzzer, RoundAction.BUZZ, RoundInput.none(), at));
    for (String text : List.of("Eins", "Zwei", "Drei")) {
      at = at.plusSeconds(10);
      state = judged(state, answer(new Nickname(viewOf(state).actor()), text, at));
    }
    while (viewOf(state).phase() == SurveyBoardPhase.REVEAL) {
      state = handled(state, new WakeUp(surveyBoard.wakeUpAt(state).orElseThrow()));
    }
    return state;
  }

  private static CatalogQuestion questionWithPoints(String id, int... points) {
    List<String> texts = List.of("Eins", "Zwei", "Drei");
    return new CatalogQuestion(
        id,
        "alltag-leute",
        "Frage " + id,
        IntStream.range(0, points.length)
            .mapToObj(
                index -> new CatalogAnswer(id + index, texts.get(index), points[index], List.of()))
            .toList());
  }

  private SurveyBoard redInControlAfterAnnaRevealedKaffeeKochen() {
    SurveyBoard annaAnswers = annaBuzzedForTheMorningQuestion();
    SurveyBoard cemCounters = judged(annaAnswers, answer(ANNA, "Kaffee", START.plusSeconds(7)));
    SurveyBoard benAtTurn =
        judged(cemCounters, answer(CEM, "Zeitung lesen", START.plusSeconds(10)));
    assertThat(viewOf(benAtTurn).controlTeam()).isEqualTo(Team.RED);
    assertThat(viewOf(benAtTurn).actor()).isEqualTo("Ben");
    return benAtTurn;
  }

  private SurveyBoard redInControlAfterAnnaFoundTheTopAnswer() {
    return redInControlAfterAnnaFoundTheTopAnswer(settings(1, true));
  }

  private SurveyBoard redInControlAfterAnnaFoundTheTopAnswer(SurveyBoardSettings settings) {
    return judged(
        annaBuzzedForTheMorningQuestion(settings),
        answer(ANNA, "Schlummertaste", START.plusSeconds(10)));
  }

  private SurveyBoard annaBuzzedForTheMorningQuestion() {
    return annaBuzzedForTheMorningQuestion(settings(1, true));
  }

  private SurveyBoard annaBuzzedForTheMorningQuestion(SurveyBoardSettings settings) {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"), laterQuestion("q3"));
    SurveyBoard buzzing =
        handled(
            surveyBoard.start(settings, new RoundStart(TEAMS, START, 1)),
            new WakeUp(START.plusSeconds(3)));
    return handled(
        buzzing, new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
  }

  private SurveyBoard answeredInTurn(SurveyBoard atTurn, String... answers) {
    SurveyBoard state = atTurn;
    Instant at = TEAM_PLAY;
    for (String text : answers) {
      Nickname actor = new Nickname(viewOf(state).actor());
      state = judged(state, answer(actor, text, at));
      at = at.plusSeconds(10);
    }
    return state;
  }

  private SurveyBoard judged(SurveyBoard state, PlayerActed answer) {
    return handled(handled(state, answer), new WakeUp(answer.at().plusSeconds(3)));
  }

  private static PlayerActed answer(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  private SurveyBoard handled(SurveyBoard state, RoundEvent event) {
    return surveyBoard.handle(state, event).state();
  }

  private SurveyBoardView viewOf(SurveyBoard state) {
    return surveyBoard.viewFor(state, new Viewer.Spectator());
  }

  private static SurveyBoardSettings settings(int questions, boolean stealEnabled) {
    return new SurveyBoardSettings(questions, null, null, null, 15, 25, 40, 60, stealEnabled);
  }

  private static CatalogQuestion laterQuestion(String id) {
    return new CatalogQuestion(id, "alltag-leute", "Frage " + id, MorningQuestion.BOARD);
  }
}
