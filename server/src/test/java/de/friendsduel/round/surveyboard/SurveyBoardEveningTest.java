package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.room.Nickname;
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
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardStruck;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SurveyBoardEveningTest {

  private static final Instant START = Instant.parse("2026-12-03T20:00:00Z");
  private static final Instant TEAM_PLAY = START.plusSeconds(13);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname CEM = new Nickname("Cem");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Nickname FRITZ = new Nickname("Fritz");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, CARLA), Team.BLUE, List.of(CEM, DORA));

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());

  @Test
  void removingBenAtTurnCountsAsHisTimeRunningOutAndCarlaIsNextWhileBenNeverComesAgain() {
    SurveyBoard benAtTurn = redInControlWithBenAtTurn();
    Instant benLeaves = TEAM_PLAY.plusSeconds(5);

    SurveyBoard withoutBen = handled(benAtTurn, new PlayerLeft(BEN, benLeaves));
    assertThat(surveyBoard.allows(withoutBen, BEN, RoundAction.ANSWER)).isTrue();
    RoundStep<SurveyBoard> step = surveyBoard.handle(withoutBen, new TimeUp(benLeaves));

    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardStruck(Team.RED, 1)));
    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Ben", null, SurveyBoardOutcome.TIME_UP, null, null, null));
    SurveyBoard carlaAtTurn = handled(step.state(), new WakeUp(benLeaves.plusSeconds(3)));
    assertThat(viewOf(carlaAtTurn).actor()).isEqualTo("Carla");
    SurveyBoard annaAtTurn =
        judged(carlaAtTurn, answer(CARLA, "Kaffee", benLeaves.plusSeconds(10)));
    assertThat(viewOf(annaAtTurn).actor()).isEqualTo("Anna");
    SurveyBoard afterAnna = judged(annaAtTurn, answer(ANNA, "Handy", benLeaves.plusSeconds(20)));
    assertThat(viewOf(afterAnna).actor()).isEqualTo("Carla");
    assertThat(surveyBoard.allows(afterAnna, BEN, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void removingAnnaInFrontWhileBuzzingMovesUpBenWhoMayBuzzInTheSameTimeWithoutHerTimeRunningOut() {
    SurveyBoard buzzing = buzzingForTheMorningQuestion();

    SurveyBoard withoutAnna = handled(buzzing, new PlayerLeft(ANNA, START.plusSeconds(5)));

    assertThat(viewOf(withoutAnna).front()).isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Cem"));
    assertThat(surveyBoard.allows(withoutAnna, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(surveyBoard.allows(withoutAnna, BEN, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.timeLimit(withoutAnna)).isEqualTo(surveyBoard.timeLimit(buzzing));
    SurveyBoard benAnswers =
        handled(
            withoutAnna,
            new PlayerActed(BEN, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(6)));
    assertThat(viewOf(benAnswers).actor()).isEqualTo("Ben");
  }

  @Test
  void whenAnnaTheOnlyPlayerOfRedIsRemovedWhileBuzzingTheDrawWhenTheTimeRunsOutPicksCem() {
    SurveyBoard buzzing =
        buzzingForTheMorningQuestion(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CEM)));

    SurveyBoard withoutAnna = handled(buzzing, new PlayerLeft(ANNA, START.plusSeconds(5)));
    SurveyBoard answering = handled(withoutAnna, new TimeUp(START.plusSeconds(18)));

    assertThat(viewOf(withoutAnna).front()).isEqualTo(Map.of(Team.BLUE, "Cem"));
    assertThat(viewOf(answering).phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(viewOf(answering).actor()).isEqualTo("Cem");
  }

  @Test
  void removingAnnaInFrontDuringTheIntroLetsBenBuzzForRedOnceTheIntroIsOver() {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"), laterQuestion("q3"));
    SurveyBoard intro = surveyBoard.start(settings(), new RoundStart(TEAMS, START, 1));

    SurveyBoard withoutAnna = handled(intro, new PlayerLeft(ANNA, START.plusSeconds(1)));
    SurveyBoard buzzing = handled(withoutAnna, new WakeUp(START.plusSeconds(3)));

    assertThat(viewOf(buzzing).front()).isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Cem"));
    assertThat(surveyBoard.allows(buzzing, BEN, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void removingBenWhileTheVerdictBeforeHisTurnIsShownPutsCarlaAtTurnOnceTheVerdictIsOver() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard verdict =
        handled(annaAnswers, answer(ANNA, "Schlummertaste", START.plusSeconds(10)));

    SurveyBoard withoutBen = handled(verdict, new PlayerLeft(BEN, START.plusSeconds(11)));
    SurveyBoard teamTurn = handled(withoutBen, new WakeUp(TEAM_PLAY));

    assertThat(viewOf(teamTurn).actor()).isEqualTo("Carla");
    assertThat(surveyBoard.allows(teamTurn, CARLA, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.allows(teamTurn, BEN, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void removingAnnaAnsweringInTheDuelCountsAsHerTimeRunningOutAndBenBuzzesForRedAfterwards() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    Instant annaLeaves = START.plusSeconds(8);

    SurveyBoard withoutAnna = handled(annaAnswers, new PlayerLeft(ANNA, annaLeaves));
    assertThat(surveyBoard.allows(withoutAnna, ANNA, RoundAction.ANSWER)).isTrue();
    SurveyBoard cemCounters = judged(withoutAnna, new TimeUp(annaLeaves));

    assertThat(viewOf(cemCounters).actor()).isEqualTo("Cem");
    SurveyBoard buzzingAgain =
        judged(cemCounters, answer(CEM, "Zeitung lesen", annaLeaves.plusSeconds(10)));
    assertThat(viewOf(buzzingAgain).phase()).isEqualTo(SurveyBoardPhase.BUZZING);
    assertThat(viewOf(buzzingAgain).front()).isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Cem"));
  }

  @Test
  void removingCemWhileTheVerdictBeforeHisCounterIsShownLetsDoraCounterForBlue() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard verdict = handled(annaAnswers, answer(ANNA, "Zeitung lesen", START.plusSeconds(7)));

    SurveyBoard withoutCem = handled(verdict, new PlayerLeft(CEM, START.plusSeconds(8)));
    SurveyBoard counter = handled(withoutCem, new WakeUp(START.plusSeconds(10)));

    assertThat(viewOf(counter).phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(viewOf(counter).actor()).isEqualTo("Dora");
    assertThat(surveyBoard.allows(counter, DORA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void removingCemWhileTheVerdictOfTheThirdStrikeIsShownLetsDoraSubmitWhenBlueSteals() {
    SurveyBoard benAtTurn = redInControlWithBenAtTurn();
    SurveyBoard carlaAtTurn = judged(benAtTurn, answer(BEN, "Fahrrad fahren", TEAM_PLAY));
    SurveyBoard annaAtTurn =
        judged(carlaAtTurn, answer(CARLA, "Zeitung lesen", TEAM_PLAY.plusSeconds(10)));
    Instant thirdStrike = TEAM_PLAY.plusSeconds(20);
    SurveyBoard verdict = handled(annaAtTurn, answer(ANNA, "Bügeln", thirdStrike));

    SurveyBoard withoutCem = handled(verdict, new PlayerLeft(CEM, thirdStrike.plusSeconds(1)));
    SurveyBoard stealing = handled(withoutCem, new WakeUp(thirdStrike.plusSeconds(3)));

    assertThat(viewOf(stealing).phase()).isEqualTo(SurveyBoardPhase.STEALING);
    assertThat(viewOf(stealing).actor()).isEqualTo("Dora");
    assertThat(surveyBoard.allows(stealing, DORA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void removingCemInFrontWhileRedPlaysLetsDoraSubmitWhenBlueStealsAfterTheThirdStrike() {
    SurveyBoard benAtTurn = redInControlWithBenAtTurn();

    SurveyBoard withoutCem = handled(benAtTurn, new PlayerLeft(CEM, TEAM_PLAY.plusSeconds(1)));
    SurveyBoard stealing = answeredInTurn(withoutCem, "Fahrrad fahren", "Zeitung lesen", "Bügeln");

    assertThat(viewOf(stealing).phase()).isEqualTo(SurveyBoardPhase.STEALING);
    assertThat(viewOf(stealing).actor()).isEqualTo("Dora");
  }

  @Test
  void removingAnnaTheOnlyPlayerOfRedAtTurnIsAStrikeForRedWithoutAnyoneOfRedAtTurnAgain() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CEM))),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard annaAtTurn =
        judged(annaAnswers, answer(ANNA, "Schlummertaste", START.plusSeconds(10)));

    SurveyBoard withoutAnna = handled(annaAtTurn, new PlayerLeft(ANNA, TEAM_PLAY.plusSeconds(1)));
    SurveyBoard afterTimeUp = judged(withoutAnna, new TimeUp(TEAM_PLAY.plusSeconds(1)));

    assertThat(viewOf(afterTimeUp).strikes()).isEqualTo(1);
    assertThat(surveyBoard.allows(afterTimeUp, CEM, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void fritzJoiningRedDuringTheRoundIsNeverAtTurnNorSuggestsButPlaysInTheNextRound() {
    SurveyBoard redStealing = redStealingAfterBlueGotThreeStrikes(TEAMS);

    assertThat(surveyBoard.allows(redStealing, BEN, RoundAction.SUGGEST)).isTrue();
    for (RoundAction action : RoundAction.values()) {
      if (action != RoundAction.ACCEPT_ANSWER) {
        assertThat(surveyBoard.allows(redStealing, FRITZ, action)).isFalse();
      }
    }
    SurveyBoard nextRound =
        redStealingAfterBlueGotThreeStrikes(
            Map.of(Team.RED, List.of(ANNA, BEN, CARLA, FRITZ), Team.BLUE, List.of(CEM, DORA)));
    assertThat(surveyBoard.allows(nextRound, FRITZ, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void removingCemInFrontOfBlueWhileRedStealsShowsDoraInFrontForBlue() {
    SurveyBoard redStealing = redStealingAfterBlueGotThreeStrikes(TEAMS);

    SurveyBoard withoutCem = handled(redStealing, new PlayerLeft(CEM, TEAM_PLAY.plusSeconds(45)));

    assertThat(viewOf(withoutCem).front()).isEqualTo(Map.of(Team.RED, "Anna", Team.BLUE, "Dora"));
  }

  @Test
  void removingAnnaInFrontOfRedDuringTheResolutionShowsBenInFrontForRed() {
    SurveyBoard redStealing = redStealingAfterBlueGotThreeStrikes(TEAMS);
    Instant annaSubmits = TEAM_PLAY.plusSeconds(45);
    SurveyBoard resolution = judged(redStealing, answer(ANNA, "Fahrrad fahren", annaSubmits));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);

    SurveyBoard withoutAnna = handled(resolution, new PlayerLeft(ANNA, annaSubmits.plusSeconds(4)));

    assertThat(viewOf(withoutAnna).front()).isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Cem"));
  }

  private SurveyBoard redStealingAfterBlueGotThreeStrikes(Map<Team, List<Nickname>> teams) {
    SurveyBoard cemAnswers =
        handled(
            buzzingForTheMorningQuestion(teams),
            new PlayerActed(CEM, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard doraAtTurn =
        judged(cemAnswers, answer(CEM, "Schlummertaste", START.plusSeconds(10)));
    SurveyBoard stealing = answeredInTurn(doraAtTurn, "Fahrrad fahren", "Zeitung lesen", "Bügeln");
    assertThat(viewOf(stealing).stealingTeam()).isEqualTo(Team.RED);
    return stealing;
  }

  private SurveyBoard answeredInTurn(SurveyBoard atTurn, String... answers) {
    SurveyBoard state = atTurn;
    Instant at = TEAM_PLAY.plusSeconds(10);
    for (String text : answers) {
      state = judged(state, answer(new Nickname(viewOf(state).actor()), text, at));
      at = at.plusSeconds(10);
    }
    return state;
  }

  private SurveyBoard buzzingForTheMorningQuestion() {
    return buzzingForTheMorningQuestion(TEAMS);
  }

  private SurveyBoard buzzingForTheMorningQuestion(Map<Team, List<Nickname>> teams) {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"), laterQuestion("q3"));
    return handled(
        surveyBoard.start(settings(), new RoundStart(teams, START, 1)),
        new WakeUp(START.plusSeconds(3)));
  }

  private SurveyBoard redInControlWithBenAtTurn() {
    SurveyBoard annaAnswers =
        handled(
            buzzingForTheMorningQuestion(),
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard benAtTurn =
        judged(annaAnswers, answer(ANNA, "Schlummertaste", START.plusSeconds(10)));
    assertThat(viewOf(benAtTurn).actor()).isEqualTo("Ben");
    return benAtTurn;
  }

  private SurveyBoard judged(SurveyBoard state, PlayerActed answer) {
    return handled(handled(state, answer), new WakeUp(answer.at().plusSeconds(3)));
  }

  private SurveyBoard judged(SurveyBoard state, TimeUp timeUp) {
    return handled(handled(state, timeUp), new WakeUp(timeUp.at().plusSeconds(3)));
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

  private static SurveyBoardSettings settings() {
    return new SurveyBoardSettings(3, null, null, null, 15, 25, 40, 60, true);
  }

  private static CatalogQuestion laterQuestion(String id) {
    return new CatalogQuestion(id, "alltag-leute", "Frage " + id, MorningQuestion.BOARD);
  }
}
