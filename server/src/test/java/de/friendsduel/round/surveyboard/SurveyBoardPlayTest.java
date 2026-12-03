package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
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
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardBuzzed;
import de.friendsduel.round.surveyboard.SurveyBoardEffect.SurveyBoardRevealed;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardResult;
import de.friendsduel.round.surveyboard.SurveyBoardView.SurveyBoardSlot;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;

class SurveyBoardPlayTest {

  private static final Instant START = Instant.parse("2026-12-03T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CEM = new Nickname("Cem");
  private static final Nickname DORA = new Nickname("Dora");
  private static final Nickname EMIL = new Nickname("Emil");
  private static final Instant AT_BUZZ = START.plusSeconds(5);
  private static final Instant AT_ANSWER = START.plusSeconds(10);
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CEM, DORA, EMIL));

  private final PlannedCatalog catalog = new PlannedCatalog();
  private final SurveyBoardRoundType surveyBoard =
      new SurveyBoardRoundType(catalog, new ArtificialTime());

  @Test
  void roundWith3QuestionsFromACategoryPlays3QuestionsOfItAndMarksThemAsAsked() {
    catalog.offers(question("q1"), question("q2"), question("q3"));

    SurveyBoard state = surveyBoard.start(settings(3, "essen-trinken", null), start(1));

    assertThat(catalog.pickedCategory).contains("essen-trinken");
    assertThat(catalog.pickedCount).isEqualTo(3);
    assertThat(catalog.markedAsAsked).containsExactly("q1", "q2", "q3");
    SurveyBoardView view = viewOf(state);
    assertThat(view.questionNumber()).isEqualTo(1);
    assertThat(view.questionCount()).isEqualTo(3);
  }

  @Test
  void boardWith4AnswersShowsTheMorningQuestionWith4HiddenSlots() {
    catalog.offers(MorningQuestion.QUESTION);

    SurveyBoard state = surveyBoard.start(settings(1, null, 4), start(1));

    assertThat(viewOf(state).slots())
        .containsExactly(
            SurveyBoardSlot.hidden(1),
            SurveyBoardSlot.hidden(2),
            SurveyBoardSlot.hidden(3),
            SurveyBoardSlot.hidden(4));
  }

  @Test
  void eachQuestionBeginsWithAnIntroThatGoesOnByItselfAfter3SecondsWithoutRemainingTime() {
    catalog.offers(MorningQuestion.QUESTION);

    SurveyBoard state = surveyBoard.start(settings(1, null, null), start(1));

    SurveyBoardView view = viewOf(state);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.INTRO);
    assertThat(view.question()).isEqualTo("Nenne etwas, das man morgens als Erstes macht.");
    assertThat(surveyBoard.timeLimit(state)).isEmpty();
    assertThat(surveyBoard.wakeUpAt(state)).contains(START.plusSeconds(3));
    assertThat(surveyBoard.pointsOnceOver(state)).isEmpty();
  }

  @Test
  void roundWithoutSelectableQuestionsEndsAtOnceWithoutPoints() {
    SurveyBoard state = surveyBoard.start(settings(3, null, null), start(1));

    assertThat(surveyBoard.pointsOnceOver(state)).contains(Map.of());
    assertThat(surveyBoard.wakeUpAt(state)).isEmpty();
    assertThat(surveyBoard.timeLimit(state)).isEmpty();
    SurveyBoardView view = viewOf(state);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.DONE);
    assertThat(view.questionCount()).isZero();
    assertThat(view.question()).isNull();
  }

  @Test
  void catalogWithOnly2SelectableQuestionsGivesARoundOf3QuestionsOnlyThese2() {
    catalog.offers(question("q1"), question("q2"));

    SurveyBoard state = surveyBoard.start(settings(3, null, null), start(1));

    assertThat(viewOf(state).questionCount()).isEqualTo(2);
    assertThat(catalog.markedAsAsked).containsExactly("q1", "q2");
  }

  @Test
  void afterTheIntroOnlyTheTwoFrontPlayersMayBuzzWithinTheTimeLimitForBuzzing() {
    catalog.offers(MorningQuestion.QUESTION);
    SurveyBoard intro = surveyBoard.start(settings(1, null, null), start(1));

    SurveyBoard buzzing = handled(intro, new WakeUp(START.plusSeconds(3)));

    SurveyBoardView view = viewOf(buzzing);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.BUZZING);
    assertThat(view.front()).isEqualTo(Map.of(Team.RED, "Anna", Team.BLUE, "Cem"));
    assertThat(surveyBoard.wakeUpAt(buzzing)).isEmpty();
    assertThat(surveyBoard.timeLimit(buzzing))
        .contains(new TimeLimit(START.plusSeconds(3), START.plusSeconds(18)));
    assertThat(surveyBoard.allows(buzzing, ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.allows(buzzing, CEM, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.allows(buzzing, BEN, RoundAction.BUZZ)).isFalse();
    assertThat(surveyBoard.allows(buzzing, ANNA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void whenOneTeamHasNoPlayersTheOtherTeamGetsControlAfterTheIntroAsIfItHadWonTheDuel() {
    catalog.offers(MorningQuestion.QUESTION);
    RoundStart onlyRed =
        new RoundStart(Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of()), START, 1);
    SurveyBoard intro = surveyBoard.start(settings(1, null, null), onlyRed);

    SurveyBoard afterIntro = handled(intro, new WakeUp(START.plusSeconds(3)));

    SurveyBoardView view = viewOf(afterIntro);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.TEAM_TURN);
    assertThat(view.controlTeam()).isEqualTo(Team.RED);
    assertThat(view.front()).isEqualTo(Map.of(Team.RED, "Anna"));
    assertThat(view.actor()).isEqualTo("Ben");
    assertThat(surveyBoard.timeLimit(afterIntro))
        .contains(new TimeLimit(START.plusSeconds(3), START.plusSeconds(43)));
    assertThat(surveyBoard.allows(afterIntro, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.allows(afterIntro, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void frontPlayersTakeTurnsPerQuestionStartingAgainWithTheFirstAfterTheLast() {
    catalog.offers(question("q1"), question("q2"), question("q3"));
    SurveyBoard round = surveyBoard.start(settings(3, null, null), start(1));

    assertThat(viewOf(round).front()).isEqualTo(Map.of(Team.RED, "Anna", Team.BLUE, "Cem"));
    assertThat(viewOf(round.startingQuestion(1, START)).front())
        .isEqualTo(Map.of(Team.RED, "Ben", Team.BLUE, "Dora"));
    assertThat(viewOf(round.startingQuestion(2, START)).front())
        .isEqualTo(Map.of(Team.RED, "Anna", Team.BLUE, "Emil"));
  }

  @Test
  void fasterBuzzerIsShownToEveryoneAndAloneMayAnswerWithinTheTimeLimitForTheFaceoffAnswer() {
    SurveyBoard buzzing = buzzingForTheMorningQuestion();
    Instant buzzedAt = START.plusSeconds(5);

    RoundStep<SurveyBoard> step = surveyBoard.handle(buzzing, buzz(CEM, buzzedAt));

    SurveyBoard answering = step.state();
    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardBuzzed("Cem")));
    SurveyBoardView view = viewOf(answering);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(view.actor()).isEqualTo("Cem");
    assertThat(surveyBoard.timeLimit(answering))
        .contains(new TimeLimit(buzzedAt, buzzedAt.plusSeconds(25)));
    assertThat(surveyBoard.allows(answering, CEM, RoundAction.ANSWER)).isTrue();
    assertThat(surveyBoard.allows(answering, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(answering, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void whenNobodyBuzzesInTimeOneOfTheTwoFrontPlayersDrawnFromTheSeedMustAnswer() {
    Instant timeUp = START.plusSeconds(18);
    Set<String> drawn = new HashSet<>();
    for (long seed = 0; seed < 20; seed++) {
      SurveyBoard answering = handled(buzzingForTheMorningQuestion(seed), new TimeUp(timeUp));

      SurveyBoardView view = viewOf(answering);
      assertThat(view.phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
      assertThat(view.actor()).isIn("Anna", "Cem");
      assertThat(surveyBoard.timeLimit(answering))
          .contains(new TimeLimit(timeUp, timeUp.plusSeconds(25)));
      assertThat(viewOf(handled(buzzingForTheMorningQuestion(seed), new TimeUp(timeUp))).actor())
          .isEqualTo(view.actor());
      drawn.add(view.actor());
    }
    assertThat(drawn).containsExactlyInAnyOrder("Anna", "Cem");
  }

  @Test
  void topAnswerInTheFaceoffIsRevealedIntoThePotAndWinsControlWithoutACounter() {
    SurveyBoard cemAnswers = handled(buzzingForTheMorningQuestion(), buzz(CEM, AT_BUZZ));

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(cemAnswers, answer(CEM, "Schlummertaste", AT_ANSWER));

    SurveyBoard verdict = step.state();
    assertThat(step.effects()).containsExactly(new ForEveryone(new SurveyBoardRevealed(1)));
    SurveyBoardView view = viewOf(verdict);
    assertThat(view.phase()).isEqualTo(SurveyBoardPhase.VERDICT);
    assertThat(view.slots().getFirst())
        .isEqualTo(new SurveyBoardSlot(1, true, "Wecker ausmachen", 31));
    assertThat(view.pot()).isEqualTo(31);
    assertThat(surveyBoard.timeLimit(verdict)).isEmpty();
    assertThat(surveyBoard.wakeUpAt(verdict)).contains(AT_ANSWER.plusSeconds(3));
    SurveyBoard afterVerdict = handled(verdict, new WakeUp(AT_ANSWER.plusSeconds(3)));
    assertThat(viewOf(afterVerdict).controlTeam()).isEqualTo(Team.BLUE);
    assertThat(viewOf(afterVerdict).phase()).isEqualTo(SurveyBoardPhase.TEAM_TURN);
    assertThat(surveyBoard.allows(afterVerdict, ANNA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void everyoneSeesWhoHitWhichSlotWithWhatInputBeforeTheNextPlayerIsAtTurn() {
    SurveyBoard benAtTurn = redInControlWithBenAtTurn();
    Instant benAnswers = AT_ANSWER.plusSeconds(10);

    SurveyBoard verdict = handled(benAtTurn, answer(BEN, "Kaffee", benAnswers));

    assertThat(viewOf(verdict).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Ben", "Kaffee", SurveyBoardOutcome.HIT, 3, "Kaffee kochen", 17));
    assertThat(surveyBoard.allows(verdict, BEN, RoundAction.ANSWER)).isFalse();
    assertThat(surveyBoard.allows(verdict, ANNA, RoundAction.ANSWER)).isFalse();
    SurveyBoard next = handled(verdict, new WakeUp(benAnswers.plusSeconds(3)));
    assertThat(surveyBoard.allows(next, ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void counterWithABetterAnswerRevealsItIntoThePotAndWinsControl() {
    SurveyBoard annaCounters = annaCountersAfterCemRevealedKaffeeKochen();
    Instant annaAnswers = AT_ANSWER.plusSeconds(10);

    SurveyBoard verdict = handled(annaCounters, answer(ANNA, "Klo", annaAnswers));

    SurveyBoardView view = viewOf(verdict);
    assertThat(view.slots().get(1)).isEqualTo(new SurveyBoardSlot(2, true, "Toilette", 22));
    assertThat(view.pot()).isEqualTo(39);
    assertThat(viewOf(handled(verdict, new WakeUp(annaAnswers.plusSeconds(3)))).controlTeam())
        .isEqualTo(Team.RED);
  }

  @Test
  void counterWithAWorseAnswerRevealsItIntoThePotButLeavesControlWithTheFirstTeam() {
    SurveyBoard annaCounters = annaCountersAfterCemRevealedKaffeeKochen();
    Instant annaAnswers = AT_ANSWER.plusSeconds(10);

    SurveyBoard verdict = handled(annaCounters, answer(ANNA, "Duschen", annaAnswers));

    SurveyBoardView view = viewOf(verdict);
    assertThat(view.slots().get(5)).isEqualTo(new SurveyBoardSlot(6, true, "Duschen", 5));
    assertThat(view.pot()).isEqualTo(22);
    assertThat(viewOf(handled(verdict, new WakeUp(annaAnswers.plusSeconds(3)))).controlTeam())
        .isEqualTo(Team.BLUE);
  }

  @Test
  void counterAfterAMissWinsControlWithAnySlot() {
    SurveyBoard cemAnswers = handled(buzzingForTheMorningQuestion(), buzz(CEM, AT_BUZZ));
    SurveyBoard cemMissed = handled(cemAnswers, answer(CEM, "Fahrrad fahren", AT_ANSWER));
    assertThat(viewOf(cemMissed).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Cem", "Fahrrad fahren", SurveyBoardOutcome.MISS, null, null, null));
    SurveyBoard annaCounters = handled(cemMissed, new WakeUp(AT_ANSWER.plusSeconds(3)));
    Instant annaAnswers = AT_ANSWER.plusSeconds(10);

    SurveyBoard verdict = handled(annaCounters, answer(ANNA, "Duschen", annaAnswers));

    assertThat(viewOf(verdict).slots().get(5).revealed()).isTrue();
    assertThat(viewOf(handled(verdict, new WakeUp(annaAnswers.plusSeconds(3)))).controlTeam())
        .isEqualTo(Team.RED);
  }

  @Test
  void whenBothMissTheFaceoffStartsAgainWithTheSameTwoPlayersWhoMayBothBuzz() {
    SurveyBoard verdict = faceoffWithoutHit(buzzingForTheMorningQuestion(), CEM, AT_BUZZ);

    SurveyBoard buzzing = handled(verdict, new WakeUp(AT_BUZZ.plusSeconds(16)));

    assertThat(viewOf(buzzing).phase()).isEqualTo(SurveyBoardPhase.BUZZING);
    assertThat(viewOf(buzzing).front()).isEqualTo(Map.of(Team.RED, "Anna", Team.BLUE, "Cem"));
    assertThat(surveyBoard.allows(buzzing, ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.allows(buzzing, CEM, RoundAction.BUZZ)).isTrue();
    assertThat(surveyBoard.timeLimit(buzzing))
        .contains(new TimeLimit(AT_BUZZ.plusSeconds(16), AT_BUZZ.plusSeconds(31)));
  }

  @Test
  void afterThreeFaceoffsWithoutAHitTheTeamThatBuzzedFirstInTheFirstFaceoffGetsControl() {
    SurveyBoard second =
        handled(
            faceoffWithoutHit(buzzingForTheMorningQuestion(), CEM, AT_BUZZ),
            new WakeUp(AT_BUZZ.plusSeconds(16)));
    SurveyBoard third =
        handled(
            faceoffWithoutHit(second, ANNA, AT_BUZZ.plusSeconds(20)),
            new WakeUp(AT_BUZZ.plusSeconds(36)));

    SurveyBoard verdict = faceoffWithoutHit(third, ANNA, AT_BUZZ.plusSeconds(40));

    SurveyBoard afterVerdict = handled(verdict, new WakeUp(AT_BUZZ.plusSeconds(56)));
    assertThat(viewOf(afterVerdict).phase()).isEqualTo(SurveyBoardPhase.TEAM_TURN);
    assertThat(viewOf(afterVerdict).controlTeam()).isEqualTo(Team.BLUE);
  }

  @Test
  void faceoffAnswerTimeRunningOutCountsAsAMissAndTheOtherFrontPlayerMayCounter() {
    SurveyBoard cemAnswers = handled(buzzingForTheMorningQuestion(), buzz(CEM, AT_BUZZ));
    Instant timeUp = AT_BUZZ.plusSeconds(25);

    SurveyBoard verdict = handled(cemAnswers, new TimeUp(timeUp));

    assertThat(viewOf(verdict).phase()).isEqualTo(SurveyBoardPhase.VERDICT);
    assertThat(viewOf(verdict).lastResult())
        .isEqualTo(
            new SurveyBoardResult("Cem", null, SurveyBoardOutcome.TIME_UP, null, null, null));
    SurveyBoard annaCounters = handled(verdict, new WakeUp(timeUp.plusSeconds(3)));
    assertThat(surveyBoard.allows(annaCounters, ANNA, RoundAction.ANSWER)).isTrue();
    assertThat(viewOf(annaCounters).rankToBeat()).isNull();
  }

  @Test
  void counterWithAnAlreadyRevealedAnswerCostsNothingAndKeepsTheSameTimeLimit() {
    SurveyBoard annaCounters = annaCountersAfterCemRevealedKaffeeKochen();

    RoundStep<SurveyBoard> step =
        surveyBoard.handle(annaCounters, answer(ANNA, "Kaffee", AT_ANSWER.plusSeconds(10)));

    SurveyBoard stillCountering = step.state();
    assertThat(step.effects()).isEmpty();
    assertThat(viewOf(stillCountering).phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(viewOf(stillCountering).lastResult())
        .isEqualTo(
            new SurveyBoardResult(
                "Anna", "Kaffee", SurveyBoardOutcome.ALREADY_REVEALED, 3, null, null));
    assertThat(surveyBoard.timeLimit(stillCountering))
        .isEqualTo(surveyBoard.timeLimit(annaCounters));
    assertThat(surveyBoard.allows(stillCountering, ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void answerOfMoreThan80CharactersIsRejectedWithoutBeingCounted() {
    SurveyBoard cemAnswers = handled(buzzingForTheMorningQuestion(), buzz(CEM, AT_BUZZ));

    assertThatThrownBy(() ->
            surveyBoard.checkInput(
                cemAnswers, CEM, RoundAction.ANSWER, new RoundInput("a".repeat(81), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
    surveyBoard.checkInput(
        cemAnswers, CEM, RoundAction.ANSWER, new RoundInput("a".repeat(80), null));
  }

  private SurveyBoard faceoffWithoutHit(SurveyBoard buzzing, Nickname buzzer, Instant at) {
    Nickname counter = buzzer.equals(CEM) ? ANNA : CEM;
    SurveyBoard first = handled(buzzing, buzz(buzzer, at));
    SurveyBoard firstMissed = handled(first, answer(buzzer, "Fahrrad fahren", at.plusSeconds(5)));
    SurveyBoard countering = handled(firstMissed, new WakeUp(at.plusSeconds(8)));
    return handled(countering, answer(counter, "Zeitung lesen", at.plusSeconds(13)));
  }

  private SurveyBoard annaCountersAfterCemRevealedKaffeeKochen() {
    SurveyBoard cemAnswers = handled(buzzingForTheMorningQuestion(), buzz(CEM, AT_BUZZ));
    SurveyBoard verdict = handled(cemAnswers, answer(CEM, "Kaffee", AT_ANSWER));
    SurveyBoard annaCounters = handled(verdict, new WakeUp(AT_ANSWER.plusSeconds(3)));
    assertThat(viewOf(annaCounters).phase()).isEqualTo(SurveyBoardPhase.FACEOFF_ANSWER);
    assertThat(viewOf(annaCounters).actor()).isEqualTo("Anna");
    assertThat(viewOf(annaCounters).rankToBeat()).isEqualTo(3);
    return annaCounters;
  }

  @Test
  void answerBelowTheShortenedBoardCountsAsWrongAndIsAStrike() {
    SurveyBoard benAtTurn = redInControlWithBenAtTurn(4);

    SurveyBoard verdict = handled(benAtTurn, answer(BEN, "Duschen", AT_ANSWER.plusSeconds(10)));

    SurveyBoardView view = viewOf(verdict);
    assertThat(view.lastResult().outcome()).isEqualTo(SurveyBoardOutcome.STRIKE);
    assertThat(view.strikes()).isEqualTo(1);
    assertThat(view.slots()).hasSize(4);
  }

  private SurveyBoard redInControlWithBenAtTurn() {
    return redInControlWithBenAtTurn(null);
  }

  private SurveyBoard redInControlWithBenAtTurn(Integer boardSize) {
    catalog.offers(MorningQuestion.QUESTION);
    SurveyBoard buzzing =
        handled(
            surveyBoard.start(settings(1, null, boardSize), start(1)),
            new WakeUp(START.plusSeconds(3)));
    SurveyBoard annaAnswers = handled(buzzing, buzz(ANNA, AT_BUZZ));
    SurveyBoard verdict = handled(annaAnswers, answer(ANNA, "Schlummertaste", AT_ANSWER));
    return handled(verdict, new WakeUp(AT_ANSWER.plusSeconds(3)));
  }

  private SurveyBoard buzzingForTheMorningQuestion() {
    return buzzingForTheMorningQuestion(1);
  }

  private SurveyBoard buzzingForTheMorningQuestion(long seed) {
    catalog.offers(MorningQuestion.QUESTION);
    return handled(
        surveyBoard.start(settings(1, null, null), start(seed)), new WakeUp(START.plusSeconds(3)));
  }

  private static PlayerActed answer(Nickname player, String text, Instant at) {
    return new PlayerActed(player, RoundAction.ANSWER, new RoundInput(text, null), at);
  }

  private static PlayerActed buzz(Nickname player, Instant at) {
    return new PlayerActed(player, RoundAction.BUZZ, RoundInput.none(), at);
  }

  private SurveyBoard handled(SurveyBoard state, RoundEvent event) {
    return surveyBoard.handle(state, event).state();
  }

  private SurveyBoardView viewOf(SurveyBoard state) {
    return surveyBoard.viewFor(state, new Viewer.Spectator());
  }

  private static RoundStart start(long seed) {
    return new RoundStart(TEAMS, START, seed);
  }

  private static SurveyBoardSettings settings(int questions, String category, Integer boardSize) {
    return new SurveyBoardSettings(
        questions,
        category,
        category == null ? null : "Kategorie",
        boardSize,
        15,
        25,
        40,
        60,
        true);
  }

  private static CatalogQuestion question(String id) {
    return new CatalogQuestion(
        id, "essen-trinken", "Frage " + id, MorningQuestion.QUESTION.answers());
  }

  private static final class PlannedCatalog implements QuestionCatalog {

    private List<CatalogQuestion> offered = List.of();
    private Optional<String> pickedCategory = Optional.empty();
    private int pickedCount;
    private final List<String> markedAsAsked = new ArrayList<>();

    void offers(CatalogQuestion... questions) {
      offered = List.of(questions);
    }

    @Override
    public List<CatalogCategory> categories() {
      return List.of();
    }

    @Override
    public List<CatalogQuestion> pick(Optional<String> category, int count, Set<String> excluded) {
      pickedCategory = category;
      pickedCount = count;
      return offered.stream().limit(count).toList();
    }

    @Override
    public void markAsked(String questionId) {
      markedAsAsked.add(questionId);
    }
  }
}
