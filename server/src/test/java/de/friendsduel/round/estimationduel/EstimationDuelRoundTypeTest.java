package de.friendsduel.round.estimationduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.estimation.EstimationPack;
import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.estimationduel.EstimationDuelChoices.EstimationDuelPack;
import de.friendsduel.round.estimationduel.EstimationDuelEffect.EstimationDuelEstimated;
import de.friendsduel.round.estimationduel.EstimationDuelEffect.EstimationDuelRevealed;
import de.friendsduel.round.estimationduel.EstimationDuelView.EstimationDuelEstimate;
import de.friendsduel.round.estimationduel.EstimationDuelView.EstimationDuelPlayer;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import tools.jackson.databind.json.JsonMapper;

class EstimationDuelRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Map<Team, List<Nickname>> FOUR_PLAYERS =
      Map.of(
          Team.RED,
          List.of(new Nickname("Anna"), new Nickname("Ben")),
          Team.BLUE,
          List.of(new Nickname("Carla"), new Nickname("Dirk")));
  private static final RoundStart START = new RoundStart(FOUR_PLAYERS, ROUND_START, 1);
  private static final Viewer ANNA = new Viewer.Player(new Nickname("Anna"), Team.RED);
  private static final Viewer BEN = new Viewer.Player(new Nickname("Ben"), Team.RED);
  private static final Viewer CARLA = new Viewer.Player(new Nickname("Carla"), Team.BLUE);
  private static final Viewer SPECTATOR = new Viewer.Spectator();

  static final EstimationQuestion HAMBURG =
      new EstimationQuestion(
          "est-de-0100",
          "deutschland",
          "Wie viele Brücken hat Hamburg?",
          2500,
          "Brücken",
          "Freie und Hansestadt Hamburg",
          "2024",
          "mittel");
  static final EstimationQuestion ZUGSPITZE =
      new EstimationQuestion(
          "est-de-0001",
          "deutschland",
          "Wie hoch ist die Zugspitze in Metern?",
          2962,
          "Meter",
          "BKG",
          "zeitlos",
          "leicht");
  static final EstimationQuestion RHINE =
      new EstimationQuestion(
          "est-de-0200",
          "deutschland",
          "Wie lang ist der Rhein in Kilometern?",
          1233,
          "km",
          "BfG",
          "zeitlos",
          "mittel");

  private final PlannedEstimationCatalog catalog = new PlannedEstimationCatalog();
  private final EstimationDuelRoundType estimationDuel = new EstimationDuelRoundType(catalog);

  @Test
  void theEstimationDuelIsOfferedWhileTheCatalogHasSelectableQuestions() {
    catalog.names(new EstimationPack("deutschland", "Deutschland in Zahlen", 206));

    assertThat(estimationDuel.offered()).isTrue();
  }

  @Test
  void theEstimationDuelIsNotOfferedWhileNoQuestionIsSelectable() {
    catalog.names(new EstimationPack("deutschland", "Deutschland in Zahlen", 0));

    assertThat(estimationDuel.offered()).isFalse();
  }

  @Test
  void aNewEntryStartsWith5QuestionsFromAllPacks30Seconds10PointsAndBonus5() {
    assertThat(estimationDuel.defaultSettings())
        .isEqualTo(new EstimationDuelSettings(5, null, null, 30, 10, 5));
  }

  @ParameterizedTest
  @MethodSource("invalidSettings")
  void invalidSettingsAreRejectedWithTheReason(Runnable settings, String message) {
    assertThatThrownBy(settings::run).isInstanceOf(RejectionException.class).hasMessage(message);
  }

  static Stream<org.junit.jupiter.params.provider.Arguments> invalidSettings() {
    String questions = "Die Zahl der Fragen muss zwischen 1 und 10 liegen.";
    String seconds = "Die Zeit zum Schätzen muss zwischen 10 und 120 Sekunden liegen.";
    String points = "Die Punkte je Frage müssen zwischen 1 und 100 liegen.";
    String bonus = "Der Bonus für einen Volltreffer muss zwischen 0 und 100 liegen.";
    return Stream.of(
        arguments(() -> new EstimationDuelSettings(0, null, null, 30, 10, 5), questions),
        arguments(() -> new EstimationDuelSettings(11, null, null, 30, 10, 5), questions),
        arguments(() -> new EstimationDuelSettings(5, null, null, 9, 10, 5), seconds),
        arguments(() -> new EstimationDuelSettings(5, null, null, 121, 10, 5), seconds),
        arguments(() -> new EstimationDuelSettings(5, null, null, 30, 0, 5), points),
        arguments(() -> new EstimationDuelSettings(5, null, null, 30, 101, 5), points),
        arguments(() -> new EstimationDuelSettings(5, null, null, 30, 10, 101), bonus),
        arguments(() -> new EstimationDuelSettings(5, null, null, 30, 10, -1), bonus),
        arguments(
            () -> new EstimationDuelSettings(5, null, "Welt & Natur", 30, 10, 5),
            "Dieses Paket gibt es nicht."));
  }

  private static org.junit.jupiter.params.provider.Arguments arguments(
      Runnable settings, String message) {
    return org.junit.jupiter.params.provider.Arguments.of(settings, message);
  }

  @Test
  void threeQuestionsFromWeltUndNatur45Seconds20PointsAndNoBonusAreAccepted() {
    catalog.names(new EstimationPack("welt-natur", "Welt & Natur", 200));

    estimationDuel.checkSettings(
        new EstimationDuelSettings(3, "welt-natur", "Welt & Natur", 45, 20, 0));
  }

  @Test
  void aPackThatIsNotInTheCatalogIsRejected() {
    catalog.names(new EstimationPack("welt-natur", "Welt & Natur", 200));

    assertThatThrownBy(() ->
            estimationDuel.checkSettings(new EstimationDuelSettings(3, "mond", "Mond", 30, 10, 5)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
  }

  @Test
  void aKnownPackUnderAnotherNameIsRejected() {
    catalog.names(new EstimationPack("welt-natur", "Welt & Natur", 200));

    assertThatThrownBy(() ->
            estimationDuel.checkSettings(
                new EstimationDuelSettings(3, "welt-natur", "Natur", 30, 10, 5)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void aPackWhoseQuestionsAreAllSwitchedOffStaysValid() {
    catalog.names(new EstimationPack("welt-natur", "Welt & Natur", 0));

    estimationDuel.checkSettings(
        new EstimationDuelSettings(3, "welt-natur", "Welt & Natur", 60, 10, 5));
  }

  @Test
  void theChoicesNameEveryPackAndMarkThoseWithoutSelectableQuestions() {
    catalog.names(
        new EstimationPack("deutschland", "Deutschland in Zahlen", 206),
        new EstimationPack("welt-natur", "Welt & Natur", 0));

    assertThat(estimationDuel.settingsChoices())
        .contains(
            new EstimationDuelChoices(
                List.of(
                    new EstimationDuelPack("deutschland", "Deutschland in Zahlen", true),
                    new EstimationDuelPack("welt-natur", "Welt & Natur", false))));
  }

  @Test
  void anEntryOf3QuestionsFromOnePackPlaysThemAllMarkedAsAsked() {
    catalog.offers(HAMBURG, ZUGSPITZE, RHINE);

    EstimationDuel round =
        estimationDuel.start(
            new EstimationDuelSettings(3, "deutschland", "Deutschland in Zahlen", 30, 10, 5),
            START);

    assertThat(catalog.pickedPack).contains("deutschland");
    assertThat(catalog.pickedCount).isEqualTo(3);
    assertThat(catalog.markedAsAsked).containsExactly("est-de-0100", "est-de-0001", "est-de-0200");
    EstimationDuelView view = estimationDuel.viewFor(round, ANNA);
    assertThat(view.questionNumber()).isEqualTo(1);
    assertThat(view.questionCount()).isEqualTo(3);
    assertThat(view.question()).isEqualTo("Wie viele Brücken hat Hamburg?");
    assertThat(view.unit()).isEqualTo("Brücken");
  }

  @Test
  void whenTheCatalogHasOnly2QuestionsTheRoundPlaysThose2AndEnds() {
    catalog.offers(HAMBURG, ZUGSPITZE);
    EstimationDuel round = estimationDuel.start(estimationDuel.defaultSettings(), START);
    assertThat(round.questions()).hasSize(2);

    round = handled(round, new TimeUp(ROUND_START.plusSeconds(30)));
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(42)));
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(72)));
    assertThat(estimationDuel.pointsOnceOver(round)).isEmpty();
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(84)));

    assertThat(estimationDuel.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void aRoundStartingWithoutQuestionsIsOverAtOnceWithoutPoints() {
    EstimationDuel round = estimationDuel.start(estimationDuel.defaultSettings(), START);

    assertThat(estimationDuel.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(estimationDuel.timeLimit(round)).isEmpty();
    assertThat(estimationDuel.viewFor(round, SPECTATOR).questionCount()).isZero();
  }

  @Test
  void theResultOfAQuestionEndsWithTheReveal() {
    EstimationDuel round = hamburg();
    round = estimated(round, "Anna", "800", 3);
    round = estimated(round, "Ben", "3.000", 6);
    round = estimated(round, "Carla", "1 500", 9);
    assertThat(estimationDuel.resultEndsAt(round)).isEmpty();

    RoundStep<EstimationDuel> step = estimationDuel.handle(round, acted("Dirk", "2200", 12));

    assertThat(estimationDuel.resultEndsAt(step.state())).contains(ROUND_START.plusSeconds(24));
  }

  @Test
  void whenAllFourEstimateWithin12SecondsTheRevealBeginsRightAfterTheFourth() {
    EstimationDuel round = hamburg();
    round = estimated(round, "Anna", "800", 3);
    round = estimated(round, "Ben", "3.000", 6);
    round = estimated(round, "Carla", "1 500", 9);
    assertThat(estimationDuel.timeLimit(round))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(30)));

    RoundStep<EstimationDuel> step = estimationDuel.handle(round, acted("Dirk", "2200", 12));

    assertThat(step.state().phase()).isInstanceOf(EstimationPhase.Revealing.class);
    assertThat(estimationDuel.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START.plusSeconds(12), ROUND_START.plusSeconds(24)));
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new EstimationDuelEstimated("Dirk")),
            new ForEveryone(
                new EstimationDuelRevealed(
                    List.of(Team.BLUE), List.of(), Map.of(Team.RED, 0, Team.BLUE, 10))));
  }

  @Test
  void whenTheTimeRunsOutTheRevealBeginsWithTheThreeEstimates() {
    EstimationDuel round = hamburg();
    round = estimated(round, "Anna", "800", 3);
    round = estimated(round, "Ben", "3000", 6);
    round = estimated(round, "Carla", "1500", 9);

    round = handled(round, new TimeUp(ROUND_START.plusSeconds(30)));

    EstimationDuelView view = estimationDuel.viewFor(round, ANNA);
    assertThat(view.reveal().estimates())
        .extracting(EstimationDuelEstimate::nickname)
        .containsExactly("Ben", "Carla", "Anna");
    assertThat(view.reveal().points()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void aPlayerMayEstimateOnlyOnceAndKeepsTheFirstEstimate() {
    EstimationDuel round = estimated(hamburg(), "Anna", "800", 3);

    assertThat(estimationDuel.allows(round, new Nickname("Anna"), RoundAction.ANSWER)).isFalse();
    assertThat(estimationDuel.allows(round, new Nickname("Ben"), RoundAction.ANSWER)).isTrue();
    assertThat(estimationDuel.viewFor(round, ANNA).ownEstimate()).isEqualTo(800);
  }

  @Test
  void onlyEstimatingIsAllowedAndNothingElse() {
    EstimationDuel round = hamburg();
    for (RoundAction action :
        List.of(RoundAction.BUZZ, RoundAction.SUGGEST, RoundAction.ACCEPT_ANSWER)) {
      assertThat(estimationDuel.allows(round, new Nickname("Anna"), action)).isFalse();
    }
    assertThat(estimationDuel.allows(round, new Nickname("Fritz"), RoundAction.ANSWER)).isFalse();
  }

  @Test
  void whenNobodyEstimatesNoTeamGetsPoints() {
    EstimationDuel round = handled(hamburg(), new TimeUp(ROUND_START.plusSeconds(30)));

    EstimationDuelView view = estimationDuel.viewFor(round, SPECTATOR);
    assertThat(view.reveal().estimates()).isEmpty();
    assertThat(view.reveal().points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void checkInputRejectsWhatIsNotAWholeNumberAndTooLargeNumbers() {
    EstimationDuel round = hamburg();
    assertThatThrownBy(() ->
            estimationDuel.checkInput(
                round, new Nickname("Anna"), RoundAction.ANSWER, new RoundInput("2,5", null)))
        .hasMessage("Bitte gib eine ganze Zahl ein.");
    assertThatThrownBy(() ->
            estimationDuel.checkInput(
                round,
                new Nickname("Anna"),
                RoundAction.ANSWER,
                new RoundInput("1.000.000.000.000", null)))
        .hasMessage("Die Zahl ist zu groß.");
    assertThatThrownBy(() ->
            estimationDuel.checkInput(
                round, new Nickname("Anna"), RoundAction.ANSWER, new RoundInput(null, null)))
        .hasMessage("Bitte gib eine ganze Zahl ein.");
    estimationDuel.checkInput(
        round, new Nickname("Anna"), RoundAction.ANSWER, new RoundInput("2.400", null));
    estimationDuel.checkInput(
        round, new Nickname("Anna"), RoundAction.SUGGEST, new RoundInput(null, null));
  }

  @Test
  void theRevealShowsEveryEstimateWithPercentTheRightNumberAndItsSource() {
    EstimationDuel round = allFourEstimatedHamburg();

    EstimationDuelView view = estimationDuel.viewFor(round, SPECTATOR);

    assertThat(view.reveal().answer()).isEqualTo(2500);
    assertThat(view.reveal().source()).isEqualTo("Freie und Hansestadt Hamburg");
    assertThat(view.reveal().asOf()).isEqualTo("2024");
    assertThat(view.reveal().winners()).containsExactly(Team.BLUE);
    assertThat(view.reveal().estimates())
        .extracting(
            EstimationDuelEstimate::nickname,
            EstimationDuelEstimate::team,
            EstimationDuelEstimate::value,
            EstimationDuelEstimate::percent,
            EstimationDuelEstimate::closest)
        .containsExactly(
            tuple("Dirk", Team.BLUE, 2200L, 12L, true),
            tuple("Ben", Team.RED, 3000L, 20L, false),
            tuple("Carla", Team.BLUE, 1500L, 40L, false),
            tuple("Anna", Team.RED, 800L, 68L, false));
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  @Test
  void after12SecondsOfRevealTheNextQuestionBeginsAndEveryoneMayEstimateAgain() {
    EstimationDuel round = allFourEstimatedHamburg();

    round = handled(round, new TimeUp(ROUND_START.plusSeconds(24)));

    EstimationDuelView view = estimationDuel.viewFor(round, ANNA);
    assertThat(view.questionNumber()).isEqualTo(2);
    assertThat(view.question()).isEqualTo(ZUGSPITZE.question());
    assertThat(view.estimated()).isEmpty();
    assertThat(view.ownEstimate()).isNull();
    assertThat(view.reveal()).isNull();
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
    assertThat(estimationDuel.allows(round, new Nickname("Anna"), RoundAction.ANSWER)).isTrue();
    assertThat(estimationDuel.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(24), ROUND_START.plusSeconds(54)));
    assertThat(estimationDuel.pointsOnceOver(round)).isEmpty();
  }

  @Test
  void theRoundAddsUpPointsAndBonusesOfAllQuestions() {
    catalog.offers(HAMBURG, ZUGSPITZE, RHINE);
    EstimationDuel round =
        estimationDuel.start(new EstimationDuelSettings(3, null, null, 30, 10, 5), START);
    // Red wins the first with a bullseye.
    round = everyoneEstimated(round, 0, "2500", "1", "2", "3");
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(12)));
    // Blue wins the second.
    round = everyoneEstimated(round, 12, "1", "2", "2962000", "2900");
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(24)));
    // Both are just as close in the third.
    round = everyoneEstimated(round, 24, "1200", "1", "1266", "2");
    assertThat(estimationDuel.pointsOnceOver(round)).isEmpty();
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(36)));

    assertThat(estimationDuel.pointsOnceOver(round)).contains(Map.of(Team.RED, 25, Team.BLUE, 20));
  }

  @Test
  void beforeTheRevealNoViewHoldsOtherEstimatesTheRightNumberTheSourceOrLaterQuestions()
      throws Exception {
    EstimationDuel round = estimated(hamburg(), "Anna", "800", 3);

    for (Viewer viewer : List.of(BEN, CARLA, SPECTATOR)) {
      EstimationDuelView view = estimationDuel.viewFor(round, viewer);
      String json = JSON.writeValueAsString(view);
      assertThat(json).doesNotContain("800", "2500", "Freie und Hansestadt", "Zugspitze");
      assertThat(view.estimated()).containsExactly("Anna");
      assertThat(view.ownEstimate()).isNull();
      assertThat(view.reveal()).isNull();
    }
    assertThat(estimationDuel.viewFor(round, ANNA).ownEstimate()).isEqualTo(800);
    assertThat(JSON.writeValueAsString(new EstimationDuelEstimated("Anna"))).doesNotContain("800");
  }

  @Test
  void theViewNamesThePlayersOfTheRoundInTeamOrder() {
    EstimationDuelView view = estimationDuel.viewFor(hamburg(), SPECTATOR);

    assertThat(view.players())
        .containsExactly(
            new EstimationDuelPlayer("Anna", Team.RED),
            new EstimationDuelPlayer("Ben", Team.RED),
            new EstimationDuelPlayer("Carla", Team.BLUE),
            new EstimationDuelPlayer("Dirk", Team.BLUE));
  }

  @Test
  void whenTheLastMissingPlayerIsRemovedTheRevealBeginsAtOnce() {
    EstimationDuel round = hamburg();
    round = estimated(round, "Anna", "800", 3);
    round = estimated(round, "Ben", "3000", 4);
    round = estimated(round, "Carla", "1500", 5);

    round = handled(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(6)));

    assertThat(round.phase()).isInstanceOf(EstimationPhase.Revealing.class);
    assertThat(estimationDuel.viewFor(round, ANNA).players())
        .extracting(EstimationDuelPlayer::nickname)
        .doesNotContain("Dirk");
  }

  @Test
  void theEstimateOfARemovedPlayerDoesNotCount() {
    EstimationDuel round = hamburg();
    round = estimated(round, "Dirk", "2200", 3);
    round = handled(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(4)));
    round = estimated(round, "Anna", "800", 5);
    round = estimated(round, "Ben", "3000", 6);
    round = estimated(round, "Carla", "1500", 7);

    EstimationDuelView view = estimationDuel.viewFor(round, ANNA);
    assertThat(view.reveal().estimates())
        .extracting(EstimationDuelEstimate::nickname)
        .containsExactly("Ben", "Carla", "Anna");
    assertThat(view.reveal().winners()).containsExactly(Team.RED);
  }

  @Test
  void aPlayerRemovedDuringTheRevealIsNotWaitedForInTheNextQuestion() {
    EstimationDuel round = allFourEstimatedHamburg();
    round = handled(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START.plusSeconds(14)));
    assertThat(estimationDuel.viewFor(round, ANNA).reveal().estimates()).hasSize(4);
    round = handled(round, new TimeUp(ROUND_START.plusSeconds(24)));

    round = estimated(round, "Anna", "1", 25);
    round = estimated(round, "Ben", "2", 26);
    round = estimated(round, "Carla", "3", 27);

    assertThat(round.phase()).isInstanceOf(EstimationPhase.Revealing.class);
  }

  @Test
  void aWakeUpChangesNothing() {
    EstimationDuel round = hamburg();

    assertThat(handled(round, new WakeUp(ROUND_START.plusSeconds(5)))).isEqualTo(round);
  }

  @Test
  void aRunningRoundReadsBackFromJsonWithTheSameValues() throws Exception {
    EstimationDuel round = estimated(estimated(hamburg(), "Anna", "800", 3), "Carla", "1500", 4);
    EstimationDuel revealed = allFourEstimatedHamburg();

    for (EstimationDuel state : List.of(round, revealed)) {
      String json = JSON.writeValueAsString(state);
      assertThat(JSON.readValue(json, EstimationDuel.class)).isEqualTo(state);
    }
  }

  // ---- The suspense before the reveal.

  private static final ShowPace WITH_SUSPENSE =
      new ShowPace(Duration.ZERO, Duration.ofSeconds(6), Duration.ZERO);

  @Test
  void theEstimatesAreUncoveredOneByOneBeforeTheRevealWithTheRightNumber() {
    var unhurried = new EstimationDuelRoundType(catalog, WITH_SUSPENSE);
    EstimationDuel round = allFourEstimatedHamburg(unhurried);

    EstimationDuelView view = unhurried.viewFor(round, SPECTATOR);
    assertThat(view.suspense().answers())
        .extracting(UncoveredAnswer::nickname, UncoveredAnswer::text)
        .containsExactly(
            tuple("Anna", "800"),
            tuple("Ben", "3000"),
            tuple("Carla", "1500"),
            tuple("Dirk", "2200"));
    assertThat(view.suspense().millisPerAnswer()).isEqualTo(1500);
    assertThat(view.reveal()).isNull();
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(unhurried.allows(round, new Nickname("Anna"), RoundAction.ANSWER)).isFalse();
    Instant end = ROUND_START.plusSeconds(6);
    assertThat(unhurried.timeLimit(round)).contains(new TimeLimit(ROUND_START, end));

    RoundStep<EstimationDuel> reveal = unhurried.handle(round, new TimeUp(end));

    assertThat(unhurried.viewFor(reveal.state(), SPECTATOR).suspense()).isNull();
    assertThat(unhurried.viewFor(reveal.state(), SPECTATOR).reveal().answer()).isEqualTo(2500);
    assertThat(reveal.effects()).hasSize(1);
  }

  @Test
  void withoutAnyEstimateThereIsNoSuspense() {
    var unhurried = new EstimationDuelRoundType(catalog, WITH_SUSPENSE);
    catalog.offers(HAMBURG);
    EstimationDuel round = unhurried.start(unhurried.defaultSettings(), START);

    EstimationDuel after = unhurried.handle(round, new TimeUp(ROUND_START.plusSeconds(30))).state();

    assertThat(unhurried.viewFor(after, SPECTATOR).reveal()).isNotNull();
  }

  @Test
  void aPlayerRemovedDuringTheSuspenseIsNotWaitedForInTheNextQuestion() {
    var unhurried = new EstimationDuelRoundType(catalog, WITH_SUSPENSE);
    EstimationDuel round = allFourEstimatedHamburg(unhurried);

    EstimationDuel without =
        unhurried.handle(round, new PlayerLeft(new Nickname("Dirk"), ROUND_START)).state();

    assertThat(without.participates(new Nickname("Dirk"))).isFalse();
    assertThat(unhurried.viewFor(without, SPECTATOR).suspense()).isNotNull();
  }

  @Test
  void theQuestionStartsWithTheTimeToEstimateAndIsGoneWithTheReveal() {
    assertThat(estimationDuel.questionStartsAt(hamburg())).contains(ROUND_START);
    assertThat(estimationDuel.questionStartsAt(allFourEstimatedHamburg())).isEmpty();
  }

  private EstimationDuel allFourEstimatedHamburg(EstimationDuelRoundType unhurried) {
    catalog.offers(HAMBURG, ZUGSPITZE, RHINE);
    EstimationDuel round = unhurried.start(unhurried.defaultSettings(), START);
    round = unhurried.handle(round, acted("Anna", "800", 0)).state();
    round = unhurried.handle(round, acted("Ben", "3000", 0)).state();
    round = unhurried.handle(round, acted("Carla", "1500", 0)).state();
    return unhurried.handle(round, acted("Dirk", "2200", 0)).state();
  }

  private EstimationDuel hamburg() {
    catalog.offers(HAMBURG, ZUGSPITZE, RHINE);
    return estimationDuel.start(estimationDuel.defaultSettings(), START);
  }

  private EstimationDuel allFourEstimatedHamburg() {
    return everyoneEstimated(hamburg(), 0, "800", "3000", "1500", "2200");
  }

  private EstimationDuel everyoneEstimated(
      EstimationDuel round, int at, String anna, String ben, String carla, String dirk) {
    round = estimated(round, "Anna", anna, at);
    round = estimated(round, "Ben", ben, at);
    round = estimated(round, "Carla", carla, at);
    return estimated(round, "Dirk", dirk, at);
  }

  private EstimationDuel estimated(EstimationDuel round, String player, String text, int second) {
    assertThat(estimationDuel.allows(round, new Nickname(player), RoundAction.ANSWER)).isTrue();
    estimationDuel.checkInput(
        round, new Nickname(player), RoundAction.ANSWER, new RoundInput(text, null));
    return estimationDuel.handle(round, acted(player, text, second)).state();
  }

  private EstimationDuel handled(EstimationDuel round, de.friendsduel.round.RoundEvent event) {
    return estimationDuel.handle(round, event).state();
  }

  private static PlayerActed acted(String player, String text, int second) {
    return new PlayerActed(
        new Nickname(player),
        RoundAction.ANSWER,
        new RoundInput(text, null),
        ROUND_START.plusSeconds(second));
  }
}
