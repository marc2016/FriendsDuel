package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.majority.MajorityPack;
import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.SuspenseView;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.majoritygame.MajorityGameChoices.MajorityGamePack;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameAnswered;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameMerged;
import de.friendsduel.round.majoritygame.MajorityGameEffect.MajorityGameRevealed;
import de.friendsduel.round.majoritygame.MajorityGameView.MajorityGameGroup;
import de.friendsduel.round.majoritygame.MajorityGameView.MajorityGameMember;
import de.friendsduel.round.majoritygame.MajorityGameView.MajorityGamePlayer;
import de.friendsduel.round.majoritygame.MajorityGameView.MajorityGameReveal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import tools.jackson.databind.json.JsonMapper;

class MajorityGameRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-17T20:00:00Z");
  private static final Map<Team, List<Nickname>> FIVE_PLAYERS =
      Map.of(
          Team.RED,
          List.of(new Nickname("Anna"), new Nickname("Ben"), new Nickname("Emil")),
          Team.BLUE,
          List.of(new Nickname("Carla"), new Nickname("Dirk")));
  private static final RoundStart START = new RoundStart(FIVE_PLAYERS, ROUND_START, 1);
  private static final Viewer ANNA = new Viewer.Player(new Nickname("Anna"), Team.RED);

  private static final MajorityQuestion OTHER =
      new MajorityQuestion("maj-al-0004", "alltag", "Frage vier", "leicht", List.of());
  private static final MajorityQuestion ANOTHER =
      new MajorityQuestion("maj-al-0005", "alltag", "Frage fünf", "leicht", List.of());

  private final PlannedMajorityCatalog catalog = new PlannedMajorityCatalog();
  private final MajorityGameRoundType majorityGame = new MajorityGameRoundType(catalog);

  @Test
  void majorityWinsIsOfferedWhileTheCatalogNamesAPackWithSelectableQuestions() {
    catalog.names(new MajorityPack("alltag", "Alltag & Zuhause", 147));

    assertThat(majorityGame.offered()).isTrue();
  }

  @Test
  void majorityWinsIsNotOfferedWhileNoMajorityQuestionIsSelectable() {
    catalog.names();

    assertThat(majorityGame.offered()).isFalse();
  }

  @Test
  void aNewEntryStartsWith5QuestionsFromAllPacks30SecondsToAnswerAnd12Points() {
    assertThat(majorityGame.defaultSettings())
        .isEqualTo(new MajorityGameSettings(5, null, null, 30, 12));
  }

  @Test
  void aPackWhoseNameDoesNotMatchTheNameInTheCatalogIsRejected() {
    catalog.names(new MajorityPack("alltag", "Alltag & Zuhause", 147));

    assertThatThrownBy(() ->
            majorityGame.checkSettings(
                new MajorityGameSettings(3, "alltag", "Essen, Trinken & Feiern", 30, 12)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void theChoicesNameEveryPackOfTheCatalogAndMarkThoseWithoutSelectableQuestions() {
    catalog.names(
        new MajorityPack("alltag", "Alltag & Zuhause", 0),
        new MajorityPack("essen-feiern", "Essen, Trinken & Feiern", 150));

    assertThat(majorityGame.settingsChoices())
        .contains(
            new MajorityGameChoices(
                List.of(
                    new MajorityGamePack("alltag", "Alltag & Zuhause", false),
                    new MajorityGamePack("essen-feiern", "Essen, Trinken & Feiern", true))));
  }

  @Test
  void anEntryOf3QuestionsFromAlltagZuhausePlays3QuestionsOfThatPackAllMarkedAsAsked() {
    catalog.offers(FridgeQuestion.QUESTION, LaterQuestions.PET, LaterQuestions.BREAKFAST);

    MajorityGame round =
        majorityGame.start(
            new MajorityGameSettings(3, "alltag", "Alltag & Zuhause", 30, 12), START);

    assertThat(catalog.pickedPack).contains("alltag");
    assertThat(catalog.pickedCount).isEqualTo(3);
    assertThat(catalog.markedAsAsked).containsExactly("maj-al-0001", "maj-al-0002", "maj-al-0003");
    MajorityGameView view = majorityGame.viewFor(round, ANNA);
    assertThat(view.questionNumber()).isEqualTo(1);
    assertThat(view.questionCount()).isEqualTo(3);
    assertThat(view.question()).isEqualTo(FridgeQuestion.QUESTION.question());
  }

  @Test
  void aRoundStartingWithoutSelectableQuestionsIsOverAtOnceWithoutPoints() {
    MajorityGame round = majorityGame.start(majorityGame.defaultSettings(), START);

    assertThat(majorityGame.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(majorityGame.timeLimit(round)).isEmpty();
  }

  @Test
  void whenAllFivePlayersAnswerWithin15SecondsTheRevealBeginsRightAfterTheFifthAnswer() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();
    round = answered(round, "Anna", "Milch", 3);
    round = answered(round, "Ben", "Vollmilch", 6);
    round = answered(round, "Emil", "Butter", 9);
    round = answered(round, "Carla", "MILCH!", 12);
    assertThat(majorityGame.timeLimit(round))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(30)));

    round = answered(round, "Dirk", "Ketchup", 15);

    assertThat(majorityGame.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(15), ROUND_START.plusSeconds(30)));
  }

  @Test
  void theAnswersAreUncoveredOneByOneBeforeTheReveal() {
    var unhurried =
        new MajorityGameRoundType(
            catalog, new ShowPace(Duration.ZERO, Duration.ofSeconds(6), Duration.ZERO));
    catalog.offers(FridgeQuestion.QUESTION);
    MajorityGame round = unhurried.start(new MajorityGameSettings(1, null, null, 30, 12), START);
    var milk = new RoundInput("Milch", null);
    round =
        unhurried
            .handle(
                round,
                new PlayerActed(
                    new Nickname("Anna"), RoundAction.ANSWER, milk, ROUND_START.plusSeconds(3)))
            .state();
    Instant timeUp = ROUND_START.plusSeconds(30);

    MajorityGame suspense = unhurried.handle(round, new TimeUp(timeUp)).state();

    assertThat(unhurried.viewFor(suspense, ANNA).suspense())
        .isEqualTo(new SuspenseView(List.of(new UncoveredAnswer("Anna", Team.RED, "Milch")), 1500));
    assertThat(unhurried.viewFor(suspense, ANNA).reveal()).isNull();

    MajorityGame reveal = unhurried.handle(suspense, new TimeUp(timeUp.plusMillis(1500))).state();

    assertThat(unhurried.viewFor(reveal, ANNA).suspense()).isNull();
    assertThat(unhurried.viewFor(reveal, ANNA).reveal()).isNotNull();
  }

  private MajorityGame fridgeQuestionWith30SecondsToAnswer() {
    catalog.offers(FridgeQuestion.QUESTION, LaterQuestions.PET, LaterQuestions.BREAKFAST);
    return majorityGame.start(majorityGame.defaultSettings(), START);
  }

  private MajorityGame answered(MajorityGame round, String player, String text, int second) {
    return majorityGame
        .handle(
            round,
            new PlayerActed(
                new Nickname(player),
                RoundAction.ANSWER,
                new RoundInput(text, null),
                ROUND_START.plusSeconds(second)))
        .state();
  }

  @Test
  void whenTheTimeRunsOutWithAllButDirkAnsweredTheRevealBeginsWithTheFourAnswersWithoutDirk() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();
    round = answered(round, "Anna", "Milch", 3);
    round = answered(round, "Ben", "Vollmilch", 6);
    round = answered(round, "Emil", "Butter", 9);
    round = answered(round, "Carla", "MILCH!", 12);

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    assertThat(majorityGame.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(30), ROUND_START.plusSeconds(45)));
    assertThat(majorityGame.viewFor(round, ANNA).reveal().groups())
        .flatExtracting(MajorityGameGroup::members)
        .extracting(MajorityGameMember::nickname)
        .containsExactlyInAnyOrder("Anna", "Ben", "Carla", "Emil");
  }

  @Test
  void removingDirkTheLastPlayerMissingRevealsAtOnceWithBlueCountingOnlyCarla() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();
    round = answered(round, "Anna", "Milch", 3);
    round = answered(round, "Ben", "Vollmilch", 6);
    round = answered(round, "Emil", "Butter", 9);
    round = answered(round, "Carla", "MILCH!", 12);

    RoundStep<MajorityGame> step =
        majorityGame.handle(
            round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(20)));

    assertThat(majorityGame.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START.plusSeconds(20), ROUND_START.plusSeconds(35)));
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new MajorityGameRevealed(List.of("Milch"), Map.of(Team.RED, 8, Team.BLUE, 12))));
  }

  @Test
  void dirksAnswerIsDroppedWhenHeIsRemovedAndNoOneSeesThatHeAnswered() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();
    round = answered(round, "Anna", "Milch", 3);
    round = answered(round, "Dirk", "Milch", 6);

    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(10)))
            .state();
    assertThat(majorityGame.viewFor(round, ANNA).answered()).containsExactly("Anna");
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    assertThat(majorityGame.viewFor(round, ANNA).reveal().groups())
        .flatExtracting(MajorityGameGroup::members)
        .extracting(MajorityGameMember::nickname)
        .containsExactly("Anna");
  }

  @Test
  void dirkMayNoLongerAnswerOnceHeIsRemoved() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();

    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(10)))
            .state();

    assertThat(majorityGame.allows(round, new Nickname("Dirk"), RoundAction.ANSWER)).isFalse();
  }

  @Test
  void onceDirkIsRemovedTheViewNoLongerListsHimAmongThePlayers() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();

    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(10)))
            .state();

    assertThat(majorityGame.viewFor(round, ANNA).players())
        .extracting(MajorityGamePlayer::nickname)
        .containsExactly("Anna", "Ben", "Emil", "Carla");
  }

  @Test
  void annaWhoAnsweredMilchMayNotAnswerAgainAndHerAnswerStaysMilch() {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Milch", 3);

    assertThat(majorityGame.allows(round, new Nickname("Anna"), RoundAction.ANSWER)).isFalse();
    assertThat(majorityGame.viewFor(round, ANNA).ownAnswer()).isEqualTo("Milch");
  }

  @Test
  void anAnswerOf41CharactersIsRejectedAsTooLongAndAnnaMayStillAnswer() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();
    var anna = new Nickname("Anna");

    assertThatThrownBy(() ->
            majorityGame.checkInput(
                round, anna, RoundAction.ANSWER, new RoundInput("a".repeat(41), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
    assertThat(majorityGame.allows(round, anna, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void anAnswerWithoutTextIsRejected() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();

    assertThatThrownBy(() ->
            majorityGame.checkInput(
                round, new Nickname("Anna"), RoundAction.ANSWER, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte gib eine Antwort ein.");
  }

  @Test
  void anAnswerOf40CharactersIsAccepted() {
    MajorityGame round = fridgeQuestionWith30SecondsToAnswer();

    majorityGame.checkInput(
        round, new Nickname("Anna"), RoundAction.ANSWER, new RoundInput("a".repeat(40), null));
  }

  @Test
  void theRevealShowsMilchWithAnnaBenAndCarlaAsMajorityThenButterAndKetchupWith8And6Points() {
    MajorityGame round = allFiveAnsweredTheFridgeQuestionAtSecond15();

    MajorityGameReveal reveal = majorityGame.viewFor(round, ANNA).reveal();

    assertThat(reveal.groups())
        .extracting(MajorityGameGroup::name, MajorityGameGroup::majority)
        .containsExactly(tuple("Milch", true), tuple("Butter", false), tuple("Ketchup", false));
    assertThat(reveal.groups())
        .extracting(MajorityGameGroup::members)
        .containsExactly(
            List.of(
                new MajorityGameMember("Anna", Team.RED, "Milch"),
                new MajorityGameMember("Ben", Team.RED, "Vollmilch"),
                new MajorityGameMember("Carla", Team.BLUE, "MILCH!")),
            List.of(new MajorityGameMember("Emil", Team.RED, "Butter")),
            List.of(new MajorityGameMember("Dirk", Team.BLUE, "Ketchup")));
    assertThat(reveal.points()).isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));
  }

  @Test
  void
      fifteenSecondsAfterTheRevealOfTheFirstOf3QuestionsTheSecondBeginsAndEveryoneMayAnswerAgain() {
    MajorityGame round = allFiveAnsweredTheFridgeQuestionAtSecond15();
    Instant revealOver = ROUND_START.plusSeconds(30);

    round = majorityGame.handle(round, new TimeUp(revealOver)).state();

    MajorityGameView view = majorityGame.viewFor(round, ANNA);
    assertThat(view.questionNumber()).isEqualTo(2);
    assertThat(view.question()).isEqualTo(LaterQuestions.PET.question());
    assertThat(view.reveal()).isNull();
    assertThat(view.ownAnswer()).isNull();
    assertThat(majorityGame.timeLimit(round))
        .contains(new TimeLimit(revealOver, revealOver.plusSeconds(30)));
    for (var player : FIVE_PLAYERS.values().stream().flatMap(List::stream).toList()) {
      assertThat(majorityGame.allows(round, player, RoundAction.ANSWER)).isTrue();
    }
  }

  private MajorityGame allFiveAnsweredTheFridgeQuestionAtSecond15() {
    return fiveAnswersToTheFridgeQuestion(fridgeQuestionWith30SecondsToAnswer());
  }

  private MajorityGame fiveAnswersToTheFridgeQuestion(MajorityGame round) {
    round = answered(round, "Anna", "Milch", 3);
    round = answered(round, "Ben", "Vollmilch", 6);
    round = answered(round, "Emil", "Butter", 9);
    round = answered(round, "Carla", "MILCH!", 12);
    return answered(round, "Dirk", "Ketchup", 15);
  }

  @Test
  void fifteenSecondsAfterTheRevealOfTheLastQuestionTheRoundIsOver() {
    catalog.offers(FridgeQuestion.QUESTION);
    MajorityGame round = majorityGame.start(new MajorityGameSettings(1, null, null, 30, 12), START);
    round = answered(round, "Anna", "Milch", 3);
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();
    assertThat(majorityGame.pointsOnceOver(round)).isEmpty();

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(45))).state();

    assertThat(majorityGame.pointsOnceOver(round)).isPresent();
    assertThat(majorityGame.timeLimit(round)).isEmpty();
  }

  @Test
  void aRoundOf5QuestionsFromACatalogWithOnly2PlaysThese2AndEnds() {
    catalog.offers(FridgeQuestion.QUESTION, LaterQuestions.PET);
    MajorityGame round = majorityGame.start(majorityGame.defaultSettings(), START);
    assertThat(majorityGame.viewFor(round, ANNA).questionCount()).isEqualTo(2);

    for (int timeUpAt : new int[] {30, 45, 75, 90}) {
      round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(timeUpAt))).state();
    }

    assertThat(majorityGame.pointsOnceOver(round)).isPresent();
  }

  @Test
  void whenTheSecondOf3QuestionsBeginsAfterRedGot8PointsTheViewShowsThemButTheRoundIsNotOver() {
    MajorityGame round = allFiveAnsweredTheFridgeQuestionAtSecond15();

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    assertThat(majorityGame.pointsOnceOver(round)).isEmpty();
    assertThat(majorityGame.viewFor(round, ANNA).roundPoints())
        .isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));
  }

  @Test
  void aRoundOf2QuestionsGivesTheSumOfItsQuestionsOnceItIsOver() {
    catalog.offers(FridgeQuestion.QUESTION, LaterQuestions.PET);
    MajorityGame round =
        fiveAnswersToTheFridgeQuestion(
            majorityGame.start(new MajorityGameSettings(2, null, null, 30, 12), START));
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();
    round = answered(round, "Anna", "Hund", 33);
    round = answered(round, "Ben", "Katze", 34);
    round = answered(round, "Emil", "Hamster", 35);
    round = answered(round, "Carla", "Hunde", 36);
    round = answered(round, "Dirk", "Welpe", 37);

    assertThat(majorityGame.pointsOnceOver(round)).isEmpty();

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(52))).state();

    assertThat(majorityGame.pointsOnceOver(round)).contains(Map.of(Team.RED, 12, Team.BLUE, 18));
  }

  @ParameterizedTest
  @MethodSource("othersThanAnna")
  void othersFindNeitherAnnasAnswerNorLikelyAnswersNorLaterQuestionsButSeeThatAnnaAnswered(
      Viewer viewer) {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Milch", 3);

    MajorityGameView view = majorityGame.viewFor(round, viewer);

    String received = JSON.writeValueAsString(view);
    assertThat(received).doesNotContain("Milch");
    FridgeQuestion.LIKELY_ANSWERS.stream()
        .flatMap(likely -> Stream.concat(Stream.of(likely.text()), likely.variants().stream()))
        .forEach(form -> assertThat(received).doesNotContain("\"" + form + "\""));
    assertThat(received)
        .doesNotContain(LaterQuestions.PET.question())
        .doesNotContain(LaterQuestions.BREAKFAST.question());
    assertThat(view.answered()).containsExactly("Anna");
  }

  static Stream<Viewer> othersThanAnna() {
    return Stream.of(
        new Viewer.Player(new Nickname("Ben"), Team.RED),
        new Viewer.Player(new Nickname("Carla"), Team.BLUE),
        new Viewer.Player(new Nickname("Emil"), Team.RED),
        new Viewer.Spectator());
  }

  @Test
  void annaWhoAnsweredMilchSeesHerAnswerWhileTheTimeRuns() {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Milch", 3);

    assertThat(majorityGame.viewFor(round, ANNA).ownAnswer()).isEqualTo("Milch");
  }

  @Test
  void annaReloadingAfterAnnaAndCarlaAnsweredSeesTheSameQuestionHerAnswerAndWhoAnswered() {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Milch", 3);
    round = answered(round, "Carla", "Butter", 5);
    MajorityGameView beforeReloading = majorityGame.viewFor(round, ANNA);

    MajorityGameView reloaded = majorityGame.viewFor(round, ANNA);

    assertThat(reloaded).isEqualTo(beforeReloading);
    assertThat(reloaded.question()).isEqualTo(FridgeQuestion.QUESTION.question());
    assertThat(reloaded.ownAnswer()).isEqualTo("Milch");
    assertThat(reloaded.answered()).containsExactly("Anna", "Carla");
  }

  @Test
  void whileTheSecondOf5QuestionsRunsAnnaWhoHasNotAnsweredSeesItsNumberWhoAnsweredAndMayAnswer() {
    catalog.offers(
        FridgeQuestion.QUESTION, LaterQuestions.PET, LaterQuestions.BREAKFAST, OTHER, ANOTHER);
    MajorityGame round = majorityGame.start(majorityGame.defaultSettings(), START);
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(45))).state();
    round = answered(round, "Carla", "Katze", 50);

    MajorityGameView view = majorityGame.viewFor(round, ANNA);

    assertThat(view.question()).isEqualTo(LaterQuestions.PET.question());
    assertThat(view.questionNumber()).isEqualTo(2);
    assertThat(view.questionCount()).isEqualTo(5);
    assertThat(view.answered()).containsExactly("Carla");
    assertThat(view.players())
        .containsExactly(
            new MajorityGamePlayer("Anna", Team.RED),
            new MajorityGamePlayer("Ben", Team.RED),
            new MajorityGamePlayer("Emil", Team.RED),
            new MajorityGamePlayer("Carla", Team.BLUE),
            new MajorityGamePlayer("Dirk", Team.BLUE));
    assertThat(majorityGame.allows(round, new Nickname("Anna"), RoundAction.ANSWER)).isTrue();
  }

  @Test
  void annasAnswerShowsEveryoneThatAnnaAnsweredWithoutHerAnswer() {
    RoundStep<MajorityGame> step =
        majorityGame.handle(
            fridgeQuestionWith30SecondsToAnswer(),
            new PlayerActed(
                new Nickname("Anna"),
                RoundAction.ANSWER,
                new RoundInput("Milch", null),
                ROUND_START.plusSeconds(3)));

    assertThat(step.effects()).containsExactly(new ForEveryone(new MajorityGameAnswered("Anna")));
  }

  @Test
  void theRevealShowsEveryoneTheMajorityMilchWith4PointsForRedAnd6ForBlue() {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Milch", 3);
    round = answered(round, "Carla", "Vollmilch", 4);

    RoundStep<MajorityGame> step =
        majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30)));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new MajorityGameRevealed(List.of("Milch"), Map.of(Team.RED, 4, Team.BLUE, 6))));
  }

  @Test
  void theViewOfARoundWithoutQuestionsShowsNoQuestion() {
    MajorityGame round = majorityGame.start(majorityGame.defaultSettings(), START);

    MajorityGameView view = majorityGame.viewFor(round, ANNA);

    assertThat(view.question()).isNull();
    assertThat(view.questionNumber()).isZero();
    assertThat(view.questionCount()).isZero();
  }

  @ParameterizedTest
  @MethodSource("othersThanAnna")
  void afterTheRevealLikelyAnswersAppearOnlyAsNamesOfGroupsSomebodyStandsIn(Viewer viewer) {
    MajorityGame round = answered(fridgeQuestionWith30SecondsToAnswer(), "Anna", "Vollmilch", 3);

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    String received = JSON.writeValueAsString(majorityGame.viewFor(round, viewer));
    FridgeQuestion.LIKELY_ANSWERS.stream()
        .flatMap(likely -> Stream.concat(Stream.of(likely.text()), likely.variants().stream()))
        .filter(form -> !form.equals("Milch") && !form.equals("Vollmilch"))
        .forEach(form -> assertThat(received).doesNotContain("\"" + form + "\""));
    assertThat(received).contains("\"Milch\"");
  }

  @Test
  void onceTheSecondQuestionRunsGroupsOfTheFirstCanNoLongerBeMergedAndItsPointsStay() {
    MajorityGame round = allFiveAnsweredTheFridgeQuestionAtSecond15();

    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    assertThat(majorityGame.allows(round, new Nickname("Anna"), RoundAction.ACCEPT_ANSWER))
        .isFalse();
    assertThat(majorityGame.viewFor(round, ANNA).roundPoints())
        .isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));
  }

  @ParameterizedTest
  @MethodSource("everyone")
  void afterTheRoomAdminTapsHundAndThenWauwauEmilStandsInHundWith4PlayersAndAllSeeTheNewPoints(
      Viewer viewer) {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();

    round = tapped(round, "Hund");
    round = tapped(round, "Wauwau");

    MajorityGameReveal reveal = majorityGame.viewFor(round, viewer).reveal();
    MajorityGameGroup hund = groupNamed(reveal, "Hund");
    assertThat(hund.members())
        .extracting(MajorityGameMember::nickname)
        .containsExactlyInAnyOrder("Anna", "Ben", "Carla", "Emil");
    assertThat(reveal.groups()).extracting(MajorityGameGroup::name).doesNotContain("Wauwau");
    assertThat(reveal.points()).isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 6));
  }

  @ParameterizedTest
  @MethodSource("everyone")
  void afterTheRoomAdminTapsHundEveryoneSeesHundSelected(Viewer viewer) {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();

    round = tapped(round, "Hund");

    MajorityGameReveal reveal = majorityGame.viewFor(round, viewer).reveal();
    assertThat(reveal.selectedGroup()).isEqualTo(groupNamed(reveal, "Hund").number());
  }

  @Test
  void mergingAfterDirkWasRemovedBeforeTheRevealCountsOnlyCarlaForBlue() {
    catalog.offers(LaterQuestions.PET, FridgeQuestion.QUESTION);
    MajorityGame round = majorityGame.start(new MajorityGameSettings(2, null, null, 30, 12), START);
    round = answered(round, "Anna", "Hund", 3);
    round = answered(round, "Ben", "Hund", 6);
    round = answered(round, "Carla", "Hunde", 9);
    round = answered(round, "Emil", "Wauwau", 12);
    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(15)))
            .state();

    round = tapped(round, "Hund");
    round = tapped(round, "Wauwau");

    assertThat(majorityGame.viewFor(round, ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 12));
  }

  @Test
  void mergingAfterDirkWasRemovedDuringTheRevealStillCountsHimForBlueAsAtTheReveal() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(18)))
            .state();
    assertThat(majorityGame.viewFor(round, ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));

    round = tapped(round, "Hund");
    round = tapped(round, "Wauwau");

    assertThat(majorityGame.viewFor(round, ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 6));
  }

  @Test
  void whenTheRoomAdminTapsTheSelectedHundAgainNoGroupIsSelectedAndNothingWasMerged() {
    MajorityGame revealed = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    MajorityGameReveal beforeSelecting = majorityGame.viewFor(revealed, ANNA).reveal();

    MajorityGame round = tapped(tapped(revealed, "Hund"), "Hund");

    MajorityGameReveal reveal = majorityGame.viewFor(round, ANNA).reveal();
    assertThat(reveal.selectedGroup()).isNull();
    assertThat(reveal).isEqualTo(beforeSelecting);
  }

  @Test
  void mergingWauwauIntoHundReplacesThePointsOfTheQuestionInThePointsOfTheRound() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    assertThat(majorityGame.viewFor(round, ANNA).roundPoints())
        .isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));

    round = tapped(tapped(round, "Hund"), "Wauwau");

    assertThat(majorityGame.viewFor(round, ANNA).roundPoints())
        .isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 6));
  }

  @Test
  void mergingWauwauIntoHundShowsEveryoneThatWauwauWentIntoHund() {
    MajorityGame round = tapped(petQuestionRevealedWithWauwauNotRecognizedAsHund(), "Hund");
    int wauwau = groupNamed(majorityGame.viewFor(round, ANNA).reveal(), "Wauwau").number();

    RoundStep<MajorityGame> step =
        majorityGame.handle(
            round,
            new PlayerActed(
                new Nickname("Anna"),
                RoundAction.ACCEPT_ANSWER,
                new RoundInput(null, wauwau),
                ROUND_START.plusSeconds(20)));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new MajorityGameMerged("Wauwau", "Hund")));
  }

  @Test
  void aGroupGrownByMergingLargerThanHundIsShownBeforeHund() {
    MajorityGame round = petQuestionRevealedWithHundTwiceAndBelloWauwauAndFiffi();

    round = tapped(tapped(round, "Fiffi"), "Wauwau");
    round = tapped(tapped(round, "Fiffi"), "Bello");

    assertThat(majorityGame.viewFor(round, ANNA).reveal().groups())
        .extracting(MajorityGameGroup::name, MajorityGameGroup::majority)
        .containsExactly(tuple("Fiffi", true), tuple("Hund", false));
  }

  @Test
  void theMembersOfAMergedGroupAreShownInTheOrderTheyAnswered() {
    MajorityGame round = petQuestionRevealedWithHundTwiceAndBelloWauwauAndFiffi();

    round = tapped(tapped(round, "Fiffi"), "Wauwau");
    round = tapped(tapped(round, "Fiffi"), "Bello");

    assertThat(groupNamed(majorityGame.viewFor(round, ANNA).reveal(), "Fiffi").members())
        .extracting(MajorityGameMember::nickname)
        .containsExactly("Carla", "Emil", "Dirk");
  }

  private MajorityGame petQuestionRevealedWithHundTwiceAndBelloWauwauAndFiffi() {
    catalog.offers(LaterQuestions.PET);
    MajorityGame round = majorityGame.start(new MajorityGameSettings(1, null, null, 30, 12), START);
    round = answered(round, "Anna", "Hund", 3);
    round = answered(round, "Ben", "Hund", 6);
    round = answered(round, "Carla", "Bello", 9);
    round = answered(round, "Emil", "Wauwau", 12);
    return answered(round, "Dirk", "Fiffi", 15);
  }

  @Test
  void tappingAGroupThatWentIntoAnotherIsRejected() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    int wauwau = groupNamed(majorityGame.viewFor(round, ANNA).reveal(), "Wauwau").number();
    MajorityGame merged = tapped(tapped(round, "Hund"), "Wauwau");

    assertThatThrownBy(() ->
            majorityGame.checkInput(
                merged,
                new Nickname("Anna"),
                RoundAction.ACCEPT_ANSWER,
                new RoundInput(null, wauwau)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Gruppe gibt es nicht.");
  }

  @Test
  void tappingWithoutAGroupIsRejected() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();

    assertThatThrownBy(() ->
            majorityGame.checkInput(
                round, new Nickname("Anna"), RoundAction.ACCEPT_ANSWER, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Gruppe gibt es nicht.");
  }

  @Test
  void theSecondQuestionWithAnswersOfAnnaAndCarlaAndPointsAfterAMergeIsReadBackAndPlaysOnAlike() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    round = tapped(round, "Hund");
    round = tapped(round, "Wauwau");
    round = majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();
    round = answered(round, "Anna", "Milch", 35);
    round = answered(round, "Carla", "Butter", 40);

    MajorityGame readBack = JSON.readValue(JSON.writeValueAsString(round), MajorityGame.class);

    assertThat(readBack).isEqualTo(round);
    assertThat(majorityGame.timeLimit(readBack))
        .contains(new TimeLimit(ROUND_START.plusSeconds(30), ROUND_START.plusSeconds(60)));
    assertThat(majorityGame.allows(readBack, new Nickname("Ben"), RoundAction.ANSWER)).isTrue();
    assertThat(majorityGame.allows(readBack, new Nickname("Anna"), RoundAction.ANSWER)).isFalse();
    assertThat(majorityGame.handle(readBack, new TimeUp(ROUND_START.plusSeconds(60))))
        .isEqualTo(majorityGame.handle(round, new TimeUp(ROUND_START.plusSeconds(60))));
  }

  @Test
  void aRevealWithAMergedGroupASelectionAndDirkRemovedIsReadBackAndPlaysOnAlike() {
    MajorityGame round = petQuestionRevealedWithWauwauNotRecognizedAsHund();
    round =
        majorityGame
            .handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(18)))
            .state();
    round = tapped(round, "Hund");
    round = tapped(round, "Wauwau");
    round = tapped(round, "Hund");

    MajorityGame readBack = JSON.readValue(JSON.writeValueAsString(round), MajorityGame.class);

    assertThat(readBack).isEqualTo(round);
    assertThat(tapped(readBack, "Katze")).isEqualTo(tapped(round, "Katze"));
    assertThat(majorityGame.viewFor(tapped(readBack, "Katze"), ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 12));
  }

  static Stream<Viewer> everyone() {
    return Stream.concat(Stream.of(ANNA), othersThanAnna());
  }

  private MajorityGame petQuestionRevealedWithWauwauNotRecognizedAsHund() {
    catalog.offers(LaterQuestions.PET, FridgeQuestion.QUESTION);
    MajorityGame round = majorityGame.start(new MajorityGameSettings(2, null, null, 30, 12), START);
    round = answered(round, "Anna", "Hund", 3);
    round = answered(round, "Ben", "Hund", 6);
    round = answered(round, "Carla", "Hunde", 9);
    round = answered(round, "Emil", "Wauwau", 12);
    return answered(round, "Dirk", "Katze", 15);
  }

  private MajorityGame tapped(MajorityGame round, String groupName) {
    int group = groupNamed(majorityGame.viewFor(round, ANNA).reveal(), groupName).number();
    return majorityGame
        .handle(
            round,
            new PlayerActed(
                new Nickname("Anna"),
                RoundAction.ACCEPT_ANSWER,
                new RoundInput(null, group),
                ROUND_START.plusSeconds(20)))
        .state();
  }

  private static MajorityGameGroup groupNamed(MajorityGameReveal reveal, String name) {
    return reveal.groups().stream()
        .filter(group -> group.name().equals(name))
        .findFirst()
        .orElseThrow();
  }
}
