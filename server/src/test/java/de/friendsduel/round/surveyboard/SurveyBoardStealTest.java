package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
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
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardPotWon;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardStruck;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSlot;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSuggestion;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SurveyBoardStealTest {

  private static final Instant START = Instant.parse("2026-12-03T20:00:00Z");
  private static final Instant TEAM_PLAY = START.plusSeconds(13);
  private static final Instant THIRD_STRIKE = TEAM_PLAY.plusSeconds(30);
  private static final Instant STEALING = THIRD_STRIKE.plusSeconds(3);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname CEM = new Nickname("Cem");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Nickname EMIL = new Nickname("Emil");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN, CARLA), Team.BLUE, List.of(CEM, DORA, EMIL));

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());

  @Test
  void withStealingSwitchedOnTheThirdStrikeLetsBlueStealWithCemWhoWasInFrontSubmitting() {
    SurveyBoard twoStrikes = redWithTwoStrikesAnd39InThePot();

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(twoStrikes, answer(BEN, "Bügeln", THIRD_STRIKE));

    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardStruck(Team.RED, 3)));
    SurveyBoard stealing = handled(step.state(), new WakeUp(STEALING));
    SurveyBoardView view = viewOf(stealing);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.STEALING);
    assertThat(view.stealingTeam()).isEqualTo(Team.BLUE);
    assertThat(view.controlTeam()).isEqualTo(Team.RED);
    assertThat(view.strikes()).isEqualTo(3);
    assertThat(view.pot()).isEqualTo(39);
    assertThat(view.actor()).isEqualTo("Cem");
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(surveyBoard.timeLimit(stealing))
        .contains(new TimeLimit(STEALING, STEALING.plusSeconds(60)));
    assertThat(surveyBoard.allows(stealing, CEM, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void cemSubmittingKaffeeWhileStealingRevealsKaffeeKochenAndBlueWinsThePotWith56Points() {
    SurveyBoard stealing = blueStealingWith39InThePot();
    assertThat(viewOf(stealing).slots().get(2).revealed()).isFalse();
    Instant cemSubmits = STEALING.plusSeconds(20);

    RoundStep<SurveyBoard> step = surveyBoard.handle(stealing, answer(CEM, "Kaffee", cemSubmits));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardRevealed(3, true)),
            new ForEveryone(new SurveyBoardPotWon(Team.BLUE, 56)));
    SurveyBoardView view = viewOf(step.state());
    assertThat(view.slots().get(2))
        .isEqualTo(new SurveyBoardSlot(3, true, true, "Kaffee kochen", 17));
    assertThat(view.pot()).isEqualTo(56);
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 56));
    SurveyBoard resolution = handled(step.state(), new WakeUp(cemSubmits.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(surveyBoard.allows(resolution, CEM, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void afterBlueStoleThePotEveryoneSeesBlueAsPotWinnerInTheVerdictAndTheResolution() {
    Instant cemSubmits = STEALING.plusSeconds(20);

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(blueStealingWith39InThePot(), answer(CEM, "Kaffee", cemSubmits));

    assertThat(step.effects()).contains(new ForEveryone(new SurveyBoardPotWon(Team.BLUE, 56)));
    assertThat(viewOf(step.state()).phase()).isEqualTo(SurveyBoardPhase.VERDICT);
    assertThat(viewOf(step.state()).potWinner()).isEqualTo(Team.BLUE);
    assertThat(viewOf(step.state(), new Viewer.Player(ANNA, Team.RED)).potWinner())
        .isEqualTo(Team.BLUE);
    assertThat(viewOf(step.state()).controlTeam()).isEqualTo(Team.RED);
    SurveyBoard resolution = handled(step.state(), new WakeUp(cemSubmits.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(resolution).potWinner()).isEqualTo(Team.BLUE);
  }

  @Test
  void cemSubmittingAnAnswerThatIsNotOnTheBoardWhileStealingLetsRedKeepThePotWith39Points() {
    SurveyBoard stealing = blueStealingWith39InThePot();
    Instant cemSubmits = STEALING.plusSeconds(20);

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(stealing, answer(CEM, "Fenster putzen", cemSubmits));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    SurveyBoardView view = viewOf(step.state());
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 39, Team.BLUE, 0));
    assertThat(view.lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Cem", "Fenster putzen", SurveyBoardOutcome.MISS, null, null, null));
    SurveyBoard resolution = handled(step.state(), new WakeUp(cemSubmits.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
    assertThat(viewOf(resolution).pot()).isEqualTo(39);
  }

  @Test
  void afterAFailedStealEveryoneSeesRedAsPotWinnerInTheVerdictAndTheResolution() {
    Instant cemSubmits = STEALING.plusSeconds(20);

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(blueStealingWith39InThePot(), answer(CEM, "Fenster putzen", cemSubmits));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).potWinner()).isEqualTo(Team.RED);
    SurveyBoard resolution = handled(step.state(), new WakeUp(cemSubmits.plusSeconds(3)));
    assertThat(viewOf(resolution).potWinner()).isEqualTo(Team.RED);
  }

  @Test
  void whileBlueStealsAndCemHasNotSubmittedNoOneSeesAPotWinner() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    assertThat(viewOf(stealing).potWinner()).isNull();
    assertThat(viewOf(stealing, new Viewer.Player(CEM, Team.BLUE)).potWinner()).isNull();
  }

  @Test
  void suggestionOfDoraIsSeenWithHerNameByEveryPlayerOfBlueButByNoPlayerOfRedAndNoSpectator() {
    SurveyBoard stealing = blueStealingWith39InThePot();
    assertThat(surveyBoard.allows(stealing, DORA, RoundAction.SUGGEST)).isTrue();

    SurveyBoard suggested = handled(stealing, suggestion(DORA, "Handy", STEALING.plusSeconds(5)));

    for (Nickname blue : List.of(CEM, DORA, EMIL)) {
      assertThat(viewOf(suggested, new Viewer.Player(blue, Team.BLUE)).suggestions())
          .containsExactly(new SurveyBoardSuggestion("Dora", "Handy"));
    }
    for (Nickname red : List.of(ANNA, BEN, CARLA)) {
      assertThat(viewOf(suggested, new Viewer.Player(red, Team.RED)).suggestions()).isEmpty();
    }
    assertThat(viewOf(suggested).suggestions()).isEmpty();
  }

  @Test
  void onlyCemWhoWasInFrontMaySubmitWhileDoraCanGoOnSuggesting() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    assertThat(surveyBoard.allows(stealing, DORA, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(stealing, EMIL, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(stealing, CEM, RoundAction.ANSWER)).isTrue();
    SurveyBoard suggested = handled(stealing, suggestion(DORA, "Handy", STEALING.plusSeconds(5)));
    assertThat(surveyBoard.allows(suggested, DORA, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void whenTheStealTimeRunsOutWithoutCemSubmittingTheMostFrequentSuggestionHandyIsJudged() {
    SurveyBoard suggested =
        suggestedInTurn(
            blueStealingWith39InThePot(),
            suggestion(DORA, "Handy", STEALING.plusSeconds(5)),
            suggestion(EMIL, "Smartphone", STEALING.plusSeconds(10)),
            suggestion(DORA, "handy", STEALING.plusSeconds(15)));
    Instant timeUp = STEALING.plusSeconds(60);

    RoundStep<SurveyBoard> step = surveyBoard.handle(suggested, new TimeUp(timeUp));

    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Dora", "handy", SurveyBoardOutcome.HIT, 4, "Aufs Handy schauen", 13));
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardRevealed(4, true)),
            new ForEveryone(new SurveyBoardPotWon(Team.BLUE, 52)));
  }

  @Test
  void whenTheStealTimeRunsOutWithEquallyFrequentSuggestionsTheNewestIsJudged() {
    SurveyBoard suggested =
        suggestedInTurn(
            blueStealingWith39InThePot(),
            suggestion(DORA, "Handy", STEALING.plusSeconds(5)),
            suggestion(EMIL, "Duschen", STEALING.plusSeconds(10)));

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(suggested, new TimeUp(STEALING.plusSeconds(60)));

    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Emil", "Duschen", SurveyBoardOutcome.HIT, 6, "Duschen", 5));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 44));
  }

  @Test
  void whenTheStealTimeRunsOutWithoutAnySuggestionRedKeepsThePot() {
    SurveyBoard stealing = blueStealingWith39InThePot();
    Instant timeUp = STEALING.plusSeconds(60);

    RoundStep<SurveyBoard> step = surveyBoard.handle(stealing, new TimeUp(timeUp));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).roundPoints()).isEqualTo(Map.of(Team.RED, 39, Team.BLUE, 0));
    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Cem", null, SurveyBoardOutcome.TIME_UP, null, null, null));
    SurveyBoard resolution = handled(step.state(), new WakeUp(timeUp.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
  }

  @Test
  void whileBlueStealsNoPlayerOfRedMayAnswerOrSuggest() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    for (Nickname red : List.of(ANNA, BEN, CARLA)) {
      assertThat(surveyBoard.allows(stealing, red, RoundAction.ANSWER)).isFalse();
      assertThat(surveyBoard.allows(stealing, red, RoundAction.SUGGEST)).isFalse();
    }
  }

  @Test
  void whenCemIsRemovedWhileStealingDoraNextInOrderSubmitsAndCemMayNoLongerAct() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    SurveyBoard withoutCem = handled(stealing, new PlayerLeft(CEM, STEALING.plusSeconds(5)));

    assertThat(viewOf(withoutCem).actor()).isEqualTo("Dora");
    assertThat(surveyBoard.allows(withoutCem, DORA, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.allows(withoutCem, CEM, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(withoutCem, CEM, RoundAction.SUGGEST)).isFalse();
    assertThat(surveyBoard.timeLimit(withoutCem)).isEqualTo(surveyBoard.timeLimit(stealing));
    SurveyBoard doraSubmitted =
        handled(withoutCem, answer(DORA, "Kaffee", STEALING.plusSeconds(10)));
    assertThat(viewOf(doraSubmitted).roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 56));
  }

  @Test
  void whenEmilIsRemovedWhileStealingHeMayNoLongerSuggestAndCemStillSubmits() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    SurveyBoard withoutEmil = handled(stealing, new PlayerLeft(EMIL, STEALING.plusSeconds(5)));

    assertThat(surveyBoard.allows(withoutEmil, EMIL, RoundAction.SUGGEST)).isFalse();
    assertThat(surveyBoard.allows(withoutEmil, DORA, RoundAction.SUGGEST)).isTrue();
    assertThat(viewOf(withoutEmil).actor()).isEqualTo("Cem");
  }

  @Test
  void ofMoreThan50SuggestionsOnlyTheNewest50AreKept() {
    SurveyBoard state = blueStealingWith39InThePot();
    for (int number = 1; number <= 51; number++) {
      state = handled(state, suggestion(DORA, "Vorschlag " + number, STEALING.plusSeconds(1)));
    }

    List<SurveyBoardSuggestion> suggestions =
        viewOf(state, new Viewer.Player(DORA, Team.BLUE)).suggestions();

    assertThat(suggestions).hasSize(50);
    assertThat(suggestions.getFirst().text()).isEqualTo("Vorschlag 2");
    assertThat(suggestions.getLast().text()).isEqualTo("Vorschlag 51");
  }

  @Test
  void suggestionOfMoreThan140CharactersIsRejected() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    assertThatThrownBy(() ->
            surveyBoard.checkInput(
                stealing, DORA, RoundAction.SUGGEST, new RoundInput("a".repeat(141), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Vorschlag ist zu lang.");
    surveyBoard.checkInput(
        stealing, DORA, RoundAction.SUGGEST, new RoundInput("a".repeat(140), null));
  }

  @Test
  void alreadyRevealedAnswerSubmittedWhileStealingCostsNothingAndCemStaysAtTurnInTheSameTime() {
    SurveyBoard stealing = blueStealingWith39InThePot();

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(stealing, answer(CEM, "Schlummertaste", STEALING.plusSeconds(10)));

    assertThat(step.effects()).isEmpty();
    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Cem", "Schlummertaste", SurveyBoardOutcome.ALREADY_REVEALED, 1, null, null));
    assertThat(surveyBoard.allows(step.state(), CEM, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.timeLimit(step.state())).isEqualTo(surveyBoard.timeLimit(stealing));
  }

  @Test
  void whenTheStealTimeRunsOutWithTheMostFrequentSuggestionAlreadyRevealedRedKeepsThePot() {
    SurveyBoard suggested =
        suggestedInTurn(
            blueStealingWith39InThePot(), suggestion(DORA, "Snooze", STEALING.plusSeconds(5)));
    Instant timeUp = STEALING.plusSeconds(60);

    RoundStep<SurveyBoard> step = surveyBoard.handle(suggested, new TimeUp(timeUp));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Dora", "Snooze", SurveyBoardOutcome.ALREADY_REVEALED, 1, null, null));
    assertThat(surveyBoard.timeLimit(step.state())).isEmpty();
  }

  @Test
  void withoutPlayersInBlueTheThirdStrikeLetsRedKeepThePotAlthoughStealingIsSwitchedOn() {
    catalog.offers(MorningQuestion.QUESTION);
    SurveyBoard state =
        handled(
            surveyBoard.start(
                settings(),
                new RoundStart(
                    Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of()), START, 1)),
            new WakeUp(START.plusSeconds(3)));
    Instant at = START.plusSeconds(3);
    for (String text : List.of("Fahrrad fahren", "Zeitung lesen")) {
      state = judged(state, answer(new Nickname(viewOf(state).actor()), text, at));
      at = at.plusSeconds(10);
    }

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(state, answer(new Nickname(viewOf(state).actor()), "Bügeln", at));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new SurveyBoardStruck(Team.RED, 3)),
            new ForEveryone(new SurveyBoardPotWon(Team.RED, 0)));
    SurveyBoard resolution = handled(step.state(), new WakeUp(at.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
  }

  @Test
  void whenCemTheOnlyPlayerOfBlueIsRemovedWhileStealingItCountsAsTimeUpAndRedKeepsThePot() {
    SurveyBoard stealing =
        blueStealingWith39InThePot(
            Map.of(Team.RED, List.of(ANNA, BEN, CARLA), Team.BLUE, List.of(CEM)));
    Instant cemLeaves = STEALING.plusSeconds(5);

    RoundStep<SurveyBoard> step = surveyBoard.handle(stealing, new PlayerLeft(CEM, cemLeaves));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new SurveyBoardPotWon(Team.RED, 39)));
    assertThat(viewOf(step.state()).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Cem", null, SurveyBoardOutcome.TIME_UP, null, null, null));
    assertThat(surveyBoard.allows(step.state(), CEM, RoundAction.ANSWER)).isFalse();
    SurveyBoard resolution = handled(step.state(), new WakeUp(cemLeaves.plusSeconds(3)));
    assertThat(viewOf(resolution).phase()).isEqualTo(SurveyBoardPhase.REVEAL);
  }

  private SurveyBoard suggestedInTurn(SurveyBoard stealing, PlayerActed... suggestions) {
    SurveyBoard state = stealing;
    for (PlayerActed suggestion : suggestions) {
      state = handled(state, suggestion);
    }
    return state;
  }

  private SurveyBoard blueStealingWith39InThePot() {
    return blueStealingWith39InThePot(TEAMS);
  }

  private SurveyBoard blueStealingWith39InThePot(Map<Team, List<Nickname>> teams) {
    SurveyBoard stealing =
        judged(redWithTwoStrikesAnd39InThePot(teams), answer(BEN, "Bügeln", THIRD_STRIKE));
    assertThat(viewOf(stealing).phase()).isEqualTo(SurveyBoardPhase.STEALING);
    return stealing;
  }

  private SurveyBoard redWithTwoStrikesAnd39InThePot() {
    return redWithTwoStrikesAnd39InThePot(TEAMS);
  }

  private SurveyBoard redWithTwoStrikesAnd39InThePot(Map<Team, List<Nickname>> teams) {
    catalog.offers(MorningQuestion.QUESTION, laterQuestion("q2"));
    SurveyBoard buzzing =
        handled(
            surveyBoard.start(settings(), new RoundStart(teams, START, 1)),
            new WakeUp(START.plusSeconds(3)));
    SurveyBoard annaAnswers =
        handled(
            buzzing,
            new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), START.plusSeconds(5)));
    SurveyBoard state = judged(annaAnswers, answer(ANNA, "Schlummertaste", START.plusSeconds(10)));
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

  private SurveyBoard judged(SurveyBoard state, PlayerActed answer) {
    return handled(handled(state, answer), new WakeUp(answer.at().plusSeconds(3)));
  }

  private static PlayerActed answer(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  private static PlayerActed suggestion(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(text, null), at);
  }

  private SurveyBoard handled(SurveyBoard state, RoundEvent event) {
    return surveyBoard.handle(state, event).state();
  }

  private SurveyBoardView viewOf(SurveyBoard state) {
    return viewOf(state, new Viewer.Spectator());
  }

  private SurveyBoardView viewOf(SurveyBoard state, Viewer viewer) {
    return surveyBoard.viewFor(state, viewer);
  }

  private static SurveyBoardSettings settings() {
    return new SurveyBoardSettings(1, null, null, null, 15, 25, 40, 60, true);
  }

  private static CatalogQuestion laterQuestion(String id) {
    return new CatalogQuestion(id, "alltag-leute", "Frage " + id, MorningQuestion.BOARD);
  }
}
