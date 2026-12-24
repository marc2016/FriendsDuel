package de.friendsduel.round.picturewhispers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.picturewhispers.PictureWhispersChoices.PictureWhispersChoicePack;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersPhase;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersPlayer;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersTask;
import de.friendsduel.whisper.WhisperPack;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class PictureWhispersRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant T0 = Instant.parse("2026-12-24T20:00:00Z");
  private static final String PENGUIN = "Ein Pinguin bestellt Pizza";
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DENNIS = new Nickname("Dennis");
  private static final Nickname EVA = new Nickname("Eva");
  private static final Nickname FINN = new Nickname("Finn");
  private static final List<Nickname> SIX = List.of(ANNA, CARLA, BEN, DENNIS, EVA, FINN);
  private static final List<Nickname> FOUR = List.of(ANNA, CARLA, BEN, DENNIS);

  private final PlannedWhisperCatalog catalog = new PlannedWhisperCatalog();
  private final PictureWhispersRoundType type = new PictureWhispersRoundType(catalog);

  private static Map<Team, List<Nickname>> teamsOf(List<Nickname> players) {
    return players.stream().collect(Collectors.groupingBy(PictureWhispersRoundTypeTest::teamOf));
  }

  private static Team teamOf(Nickname player) {
    return List.of(ANNA, BEN, EVA).contains(player) ? Team.RED : Team.BLUE;
  }

  // Starts with the seed that puts the players in this circle.
  private PictureWhispers startedInCircle(List<Nickname> circle) {
    long seed =
        LongStream.iterate(1, next -> next + 1)
            .filter(candidate -> PlayerCircle.of(teamsOf(circle), candidate).equals(circle))
            .findFirst()
            .orElseThrow();
    return type.start(type.defaultSettings(), new RoundStart(teamsOf(circle), T0, seed));
  }

  private RoundStep<PictureWhispers> act(
      PictureWhispers state, Nickname player, RoundAction action, String text, Integer choice) {
    var input = new RoundInput(text, choice);
    assertThat(type.allows(state, player, action)).isTrue();
    type.checkInput(state, player, action, input);
    return type.handle(state, new PlayerActed(player, action, input, T0.plusSeconds(5)));
  }

  private PictureWhispers choose(PictureWhispers state, Nickname player, int number) {
    return act(state, player, RoundAction.SUGGEST, null, number).state();
  }

  private PictureWhispers startedWithPenguinForAnna() {
    return startedWithPenguinForAnna(SIX);
  }

  private PictureWhispers startedWithPenguinForAnna(List<Nickname> circle) {
    catalog.holds(Stream.concat(Stream.of(PENGUIN), numberedSentences(30).stream()).toList());
    return startedInCircle(circle);
  }

  // Everybody starts their chain with the first sentence offered to them.
  private PictureWhispers passingIn(List<Nickname> circle) {
    return timeUp(startedWithPenguinForAnna(circle));
  }

  private RoundStep<PictureWhispers> draw(
      PictureWhispers state, Nickname player, int pass, String text) {
    return act(state, player, RoundAction.DRAW, text, pass);
  }

  private PictureWhispers drawAndFinish(PictureWhispers state, Nickname player, int pass) {
    PictureWhispers drawn = draw(state, player, pass, "1:2:0a0b").state();
    return draw(drawn, player, pass, "done").state();
  }

  // Everybody draws or describes what they are given until the chains have gone round.
  private PictureWhispers playedToTheEnd(PictureWhispers passing) {
    PictureWhispers round = passing;
    for (int pass = 1; pass <= passing.passCount(); pass++) {
      for (Nickname player : passing.circle()) {
        round =
            viewOf(round, player).task().sentence() != null
                ? drawAndFinish(round, player, pass)
                : act(round, player, RoundAction.ANSWER, "Ein Kellner", pass).state();
      }
    }
    return round;
  }

  private PictureWhispers leave(PictureWhispers state, Nickname player) {
    return type.handle(state, new PlayerLeft(player, T0.plusSeconds(5))).state();
  }

  private PictureWhispers timeUp(PictureWhispers state) {
    return type.handle(state, new TimeUp(type.timeLimit(state).orElseThrow().end())).state();
  }

  private long secondsIn(PictureWhispers state) {
    TimeLimit time = type.timeLimit(state).orElseThrow();
    return Duration.between(time.start(), time.end()).toSeconds();
  }

  private PictureWhispersView viewOf(PictureWhispers state, Nickname player) {
    return (PictureWhispersView) type.viewFor(state, new Viewer.Player(player, teamOf(player)));
  }

  private PictureWhispersView spectatorViewOf(PictureWhispers state) {
    return (PictureWhispersView) type.viewFor(state, new Viewer.Spectator());
  }

  private static List<String> numberedSentences(int count) {
    return IntStream.rangeClosed(1, count).mapToObj(number -> "Satz " + number).toList();
  }

  private PictureWhispers startedWith(Map<Team, List<Nickname>> teams) {
    return type.start(type.defaultSettings(), new RoundStart(teams, T0, 1));
  }

  @Test
  void aPackThatIsNotInTheCatalogIsRejected() {
    catalog.names(new WhisperPack("tiere", "Tiere", 72));

    assertThatThrownBy(
            () -> type.checkSettings(new PictureWhispersSettings("kochen", "Kochen", 60, 30, 1)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
  }

  @Test
  void aPackUnderAnotherNameIsRejectedAndTheRightNameIsTaken() {
    catalog.names(new WhisperPack("tiere", "Tiere", 72));

    type.checkSettings(new PictureWhispersSettings("tiere", "Tiere", 60, 30, 1));
    assertThatThrownBy(
            () -> type.checkSettings(new PictureWhispersSettings("tiere", "Kochen", 60, 30, 1)))
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void withoutASentenceSwitchedOnTheGameIsNotOfferedAndSaysWhy() {
    catalog.names(new WhisperPack("tiere", "Tiere", 0));
    assertThat(type.offered()).isFalse();
    assertThat(type.notOfferedReason()).isEqualTo("Im Katalog ist kein Startsatz eingeschaltet.");

    catalog.names(new WhisperPack("tiere", "Tiere", 1));
    assertThat(type.offered()).isTrue();
  }

  @Test
  void theFormOffersEveryPackAndTellsWhichHasNoSentences() {
    catalog.names(new WhisperPack("tiere", "Tiere", 72), new WhisperPack("alltag", "Alltag", 0));

    assertThat(type.settingsChoices())
        .contains(
            new PictureWhispersChoices(
                List.of(
                    new PictureWhispersChoicePack("tiere", "Tiere", true),
                    new PictureWhispersChoicePack("alltag", "Alltag", false))));
  }

  @Test
  void withThreePlayersTheRoundEndsAtOnceWithoutPoints() {
    PictureWhispers round =
        startedWith(Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA)));

    assertThat(type.pointsOnceOver(round)).contains(Map.of());
  }

  @Test
  void everyPlayerIsOfferedThreeSentencesThatNobodyElseIsOfferedFor20Seconds() {
    catalog.holds(numberedSentences(30));

    PictureWhispers round = startedInCircle(SIX);

    List<String> offered =
        SIX.stream().flatMap(player -> viewOf(round, player).offer().sentences().stream()).toList();
    assertThat(SIX)
        .allSatisfy(player -> assertThat(viewOf(round, player).offer().sentences()).hasSize(3));
    assertThat(offered).hasSize(18).doesNotHaveDuplicates();
    assertThat(type.timeLimit(round)).contains(new TimeLimit(T0, T0.plusSeconds(20)));
  }

  @Test
  void theSentencesComeFromTheChosenPackAndCountAsOffered() {
    catalog.holds(numberedSentences(30));

    type.start(
        new PictureWhispersSettings("tiere", "Tiere", 60, 30, 1),
        new RoundStart(teamsOf(FOUR), T0, 1));

    assertThat(catalog.pickedPack).contains("tiere");
    assertThat(catalog.markedAsOffered).hasSize(12).doesNotHaveDuplicates();
  }

  @Test
  void ifTheCatalogRunsShortEveryoneIsStillOfferedASentence() {
    catalog.holds(numberedSentences(5));

    PictureWhispers round = startedInCircle(SIX);

    assertThat(SIX)
        .allSatisfy(player -> assertThat(viewOf(round, player).offer().sentences()).hasSize(1));
  }

  @Test
  void withoutAnySentenceTheRoundEndsAtOnceWithoutPoints() {
    catalog.holds(List.of());

    assertThat(type.pointsOnceOver(startedInCircle(FOUR))).contains(Map.of());
  }

  @Test
  void whoDoesNotChooseInTimeStartsTheirChainWithTheFirstSentence() {
    catalog.holds(numberedSentences(30));
    PictureWhispers choosing = startedInCircle(SIX);

    PictureWhispers passing = timeUp(choosing);

    PictureWhispersTask taskOfAnna = viewOf(passing, ANNA).task();
    assertThat(taskOfAnna.chainOf()).isEqualTo("Finn");
    assertThat(taskOfAnna.sentence())
        .isEqualTo(viewOf(choosing, FINN).offer().sentences().getFirst());
  }

  @Test
  void theChainOfAnnaStartsWithTheSentenceAnnaChose() {
    catalog.holds(numberedSentences(30));
    PictureWhispers choosing = startedInCircle(SIX);
    String second = viewOf(choosing, ANNA).offer().sentences().get(1);

    PictureWhispers chosen = choose(choosing, ANNA, 2);

    assertThat(viewOf(chosen, ANNA).offer().chosen()).isEqualTo(2);
    PictureWhispersTask taskOfCarla = viewOf(timeUp(chosen), CARLA).task();
    assertThat(taskOfCarla.chainOf()).isEqualTo("Anna");
    assertThat(taskOfCarla.sentence()).isEqualTo(second);
  }

  @Test
  void onceEveryoneHasChosenThePassingStartsAtOnce() {
    catalog.holds(numberedSentences(30));
    PictureWhispers round = startedInCircle(FOUR);
    for (Nickname player : FOUR) {
      assertThat(viewOf(round, player).phase()).isEqualTo(PictureWhispersPhase.CHOOSING);
      round = choose(round, player, 1);
    }

    assertThat(viewOf(round, ANNA).phase()).isEqualTo(PictureWhispersPhase.PASSING);
    assertThat(type.timeLimit(round))
        .contains(new TimeLimit(T0.plusSeconds(5), T0.plusSeconds(65)));
  }

  @Test
  void onlyAPlayerOfTheRoundWhoHasNotChosenYetMayChoose() {
    catalog.holds(numberedSentences(30));
    PictureWhispers round = choose(startedInCircle(FOUR), ANNA, 2);

    assertThat(type.allows(round, BEN, RoundAction.SUGGEST)).isTrue();
    assertThat(type.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(round, FINN, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(round, BEN, RoundAction.DRAW)).isFalse();
  }

  @Test
  void aSentenceThatWasNotOfferedIsRejected() {
    catalog.holds(numberedSentences(30));
    PictureWhispers round = startedInCircle(FOUR);

    for (Integer number : Arrays.asList(null, 0, 4)) {
      assertThatThrownBy(() -> act(round, ANNA, RoundAction.SUGGEST, null, number))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Diesen Satz gibt es nicht.");
    }
  }

  @Test
  void whoIsRemovedWhileChoosingLeavesTheFirstSentenceAsAChainAndGetsNoTask() {
    catalog.holds(numberedSentences(30));
    PictureWhispers choosing = startedInCircle(SIX);
    String first = viewOf(choosing, FINN).offer().sentences().getFirst();

    PictureWhispers passing = timeUp(leave(choosing, FINN));

    assertThat(viewOf(passing, ANNA).task().chainOf()).isEqualTo("Finn");
    assertThat(viewOf(passing, ANNA).task().sentence()).isEqualTo(first);
    assertThat(viewOf(passing, FINN).task()).isNull();
  }

  @Test
  void ifOnlyTheRemovedPlayerHadNotChosenThePassingStartsAtOnce() {
    catalog.holds(numberedSentences(30));
    PictureWhispers round = startedInCircle(FOUR);
    for (Nickname player : List.of(ANNA, CARLA, BEN)) {
      round = choose(round, player, 1);
    }

    PictureWhispers without = leave(round, DENNIS);

    assertThat(viewOf(without, ANNA).phase()).isEqualTo(PictureWhispersPhase.PASSING);
  }

  @Test
  void whenTheTimeIsUpAnUnfinishedPictureCounts() {
    PictureWhispers round = draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state();

    PictureWhispersTask taskOfBen = viewOf(timeUp(round), BEN).task();

    assertThat(taskOfBen.chainOf()).isEqualTo("Anna");
    assertThat(taskOfBen.stepNumber()).isEqualTo(3);
    assertThat(taskOfBen.stepCount()).isEqualTo(5);
    assertThat(taskOfBen.strokes()).containsExactly("1:2:0a0b0c0d");
    assertThat(taskOfBen.sentence()).isNull();
  }

  @Test
  void ifCarlaDrewNothingBenGetsTheSentenceOfAnna() {
    PictureWhispers round = timeUp(passingIn(SIX));

    PictureWhispersTask taskOfBen = viewOf(round, BEN).task();

    assertThat(taskOfBen.chainOf()).isEqualTo("Anna");
    assertThat(taskOfBen.sentence()).isEqualTo(PENGUIN);
    assertThat(taskOfBen.strokes()).isNull();
    assertThat(taskOfBen.stepNumber()).isEqualTo(2);
  }

  @Test
  void whenTheTimeIsUpATypedTextCountsAlthoughItWasNotSentIn() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    PictureWhispers typed = act(describing, BEN, RoundAction.SUGGEST, "Ein Kellner", 2).state();

    PictureWhispersTask taskOfDennis = viewOf(timeUp(typed), DENNIS).task();
    assertThat(taskOfDennis.chainOf()).isEqualTo("Anna");
    assertThat(taskOfDennis.sentence()).isEqualTo("Ein Kellner");
  }

  @Test
  void whoDeletesTheirTextAgainIsSkipped() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());
    PictureWhispers typed = act(describing, BEN, RoundAction.SUGGEST, "Ein Kellner", 2).state();

    PictureWhispers deleted = act(typed, BEN, RoundAction.SUGGEST, null, 2).state();

    PictureWhispersTask taskOfDennis = viewOf(timeUp(deleted), DENNIS).task();
    assertThat(taskOfDennis.chainOf()).isEqualTo("Anna");
    assertThat(taskOfDennis.strokes()).containsExactly("1:2:0a0b0c0d");
  }

  @Test
  void ifSomeDrawAndOthersDescribeEveryoneHasTheLongerTime() {
    // Dennis draws the chain of Ben, so that Eva describes it; Ben draws, since Carla did nothing.
    PictureWhispers mixed = timeUp(draw(passingIn(SIX), DENNIS, 1, "1:2:0a0b").state());

    assertThat(viewOf(mixed, BEN).task().sentence()).isNotNull();
    assertThat(viewOf(mixed, EVA).task().strokes()).isNotNull();
    assertThat(secondsIn(mixed)).isEqualTo(60);
  }

  @Test
  void ifAllDescribeEveryoneHasTheTimeToDescribe() {
    PictureWhispers round = passingIn(FOUR);
    for (Nickname player : FOUR) {
      round = draw(round, player, 1, "1:2:0a0b").state();
    }

    assertThat(secondsIn(timeUp(round))).isEqualTo(30);
  }

  @Test
  void onceEveryoneIsDoneTheNextPassStartsAtOnce() {
    PictureWhispers round = passingIn(FOUR);
    for (Nickname player : FOUR) {
      assertThat(viewOf(round, ANNA).passNumber()).isEqualTo(1);
      round = drawAndFinish(round, player, 1);
    }

    assertThat(viewOf(round, ANNA).passNumber()).isEqualTo(2);
    assertThat(viewOf(round, ANNA).passCount()).isEqualTo(3);
    assertThat(viewOf(round, ANNA).task().strokes()).containsExactly("1:2:0a0b");
  }

  @Test
  void ifOnlyCarlaIsNotDoneAndIsRemovedTheNextPassStartsAtOnce() {
    PictureWhispers round = passingIn(SIX);
    for (Nickname player : List.of(ANNA, BEN, DENNIS, EVA, FINN)) {
      round = drawAndFinish(round, player, 1);
    }

    PictureWhispers without = leave(round, CARLA);

    assertThat(viewOf(without, ANNA).passNumber()).isEqualTo(2);
    assertThat(viewOf(without, BEN).task().sentence()).isEqualTo(PENGUIN);
  }

  @Test
  void whoeverIsRemovedLosesTheStepOfThePassEvenIfItWasFinished() {
    PictureWhispers round = drawAndFinish(passingIn(SIX), CARLA, 1);

    PictureWhispers next = timeUp(leave(round, CARLA));

    assertThat(viewOf(next, BEN).task().sentence()).isEqualTo(PENGUIN);
  }

  @Test
  void whoeverHasChosenAndIsRemovedIsNoLongerAmongThoseWhoAreDone() {
    PictureWhispers round = leave(choose(startedWithPenguinForAnna(), CARLA, 1), CARLA);

    assertThat(spectatorViewOf(round).done()).isEmpty();
  }

  @Test
  void takingAStrokeBackLeavesOnlyTheFirstAlsoInTheNextViewOfCarla() {
    PictureWhispers round = draw(passingIn(SIX), CARLA, 1, "1:2:0a0b").state();
    round = draw(round, CARLA, 1, "2:0:0c0d").state();
    assertThat(viewOf(round, CARLA).task().ownStrokes()).containsExactly("1:2:0a0b", "2:0:0c0d");

    round = draw(round, CARLA, 1, "undo").state();

    assertThat(viewOf(round, CARLA).task().ownStrokes()).containsExactly("1:2:0a0b");
    assertThat(viewOf(timeUp(round), BEN).task().strokes()).containsExactly("1:2:0a0b");
  }

  @Test
  void anEmptyPictureCannotBeFinished() {
    PictureWhispers round = passingIn(SIX);

    assertThatThrownBy(() -> draw(round, CARLA, 1, "done"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Zeichne erst etwas.");
  }

  @Test
  void aPieceThatDoesNotFitThePictureIsRejected() {
    PictureWhispers round = draw(passingIn(SIX), CARLA, 1, "2:2:0a0b").state();

    for (String text : Arrays.asList(null, "nonsense", "1:2:0a0b")) {
      assertThatThrownBy(() -> draw(round, CARLA, 1, text))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Dieser Strich ist ungültig.");
    }
  }

  @Test
  void aDescriptionOf81CharactersIsRejectedAsADraftToo() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    for (RoundAction action : List.of(RoundAction.SUGGEST, RoundAction.ANSWER)) {
      act(describing, BEN, action, "a".repeat(80), 2);
      assertThatThrownBy(() -> act(describing, BEN, action, "a".repeat(81), 2))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Die Beschreibung ist zu lang.");
    }
  }

  @Test
  void aDescriptionThatIsSentInIsDoneAndStaysAsItIs() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    PictureWhispers sent = act(describing, BEN, RoundAction.ANSWER, "Ein Kellner", 2).state();

    assertThat(viewOf(sent, CARLA).done()).containsExactly("Ben");
    assertThat(viewOf(describing, BEN).task().done()).isFalse();
    assertThat(viewOf(sent, BEN).task().done()).isTrue();
    assertThat(viewOf(sent, BEN).task().ownText()).isEqualTo("Ein Kellner");
    PictureWhispers late = act(sent, BEN, RoundAction.SUGGEST, "Ein", 2).state();
    assertThat(viewOf(late, BEN).task().ownText()).isEqualTo("Ein Kellner");
  }

  @Test
  void theWordsOfTheDrawingCommandsAreOrdinaryDescriptions() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    PictureWhispers typed = act(describing, BEN, RoundAction.SUGGEST, "done", 2).state();

    assertThat(viewOf(typed, BEN).done()).isEmpty();
    assertThat(viewOf(typed, BEN).task().ownText()).isEqualTo("done");
  }

  @Test
  void aFinishedPictureStaysAsItIsAndLateInputsAreDroppedWithoutAMessage() {
    PictureWhispers finished = drawAndFinish(passingIn(SIX), CARLA, 1);

    for (String late : List.of("1:2:0c0d", "2:0:0c0d", "undo", "done", "1:5:0c0d")) {
      RoundStep<PictureWhispers> step = draw(finished, CARLA, 1, late);

      assertThat(step.light()).isTrue();
      assertThat(step.state()).isEqualTo(finished);
    }
  }

  @Test
  void whatBelongsToAnEarlierPassIsDroppedWithoutAMessage() {
    PictureWhispers secondPass = timeUp(passingIn(SIX));

    for (String late : List.of("1:2:0c0d", "undo", "done")) {
      RoundStep<PictureWhispers> step = draw(secondPass, BEN, 1, late);

      assertThat(step.light()).isTrue();
      assertThat(step.state()).isEqualTo(secondPass);
    }
  }

  @Test
  void whatDoesNotFitTheTaskIsDroppedWithoutAMessage() {
    PictureWhispers round = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    assertThat(draw(round, BEN, 2, "1:2:0c0d").state()).isEqualTo(round);
    for (RoundAction action : List.of(RoundAction.SUGGEST, RoundAction.ANSWER)) {
      assertThat(act(round, DENNIS, action, "Ein Kellner", 2).state()).isEqualTo(round);
    }
  }

  @Test
  void anEmptyDescriptionCannotBeSentIn() {
    PictureWhispers describing = timeUp(draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state());

    assertThatThrownBy(() -> act(describing, BEN, RoundAction.ANSWER, null, 2))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Beschreib erst das Bild.");
  }

  @Test
  void whileTheChainsGoRoundEveryoneOfTheRoundWhoIsStillThereMayAct() {
    PictureWhispers round = leave(drawAndFinish(passingIn(SIX), CARLA, 1), FINN);

    for (RoundAction action : List.of(RoundAction.DRAW, RoundAction.SUGGEST, RoundAction.ANSWER)) {
      assertThat(type.allows(round, CARLA, action)).isTrue();
      assertThat(type.allows(round, FINN, action)).isFalse();
      assertThat(type.allows(round, new Nickname("Emil"), action)).isFalse();
    }
    assertThat(type.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void withFourPlayersEachOfTheFourChainsHasFourStepsAndTheRoundEndsWithoutPoints() {
    PictureWhispers round = playedToTheEnd(passingIn(FOUR));

    assertThat(round.chains()).hasSize(4).allMatch(chain -> chain.steps().size() == 4);
    assertThat(viewOf(round, ANNA).phase()).isEqualTo(PictureWhispersPhase.OVER);
    assertThat(type.pointsOnceOver(round)).contains(Map.of());
  }

  @Test
  void withSixPlayersSixChainsOfFiveStepsAlternateBetweenTheTeams() {
    PictureWhispers round = playedToTheEnd(passingIn(SIX));

    assertThat(round.chains()).hasSize(6);
    assertThat(round.chains())
        .allSatisfy(chain -> {
          List<Nickname> players = chain.steps().stream().map(WhisperStep::player).toList();
          assertThat(players).hasSize(5).doesNotHaveDuplicates();
          for (int step = 1; step < players.size(); step++) {
            assertThat(teamOf(players.get(step))).isNotEqualTo(teamOf(players.get(step - 1)));
          }
        });
  }

  @Test
  void benSeesTheDrawingOfCarlaAndNobodyButAnnaAndCarlaEverGetsTheSentence() {
    PictureWhispers choosing = startedWithPenguinForAnna();
    PictureWhispers drawing = timeUp(choosing);
    PictureWhispers describing = timeUp(draw(drawing, CARLA, 1, "1:2:0a0b0c0d").state());

    assertThat(viewOf(describing, BEN).task().strokes()).containsExactly("1:2:0a0b0c0d");
    assertThat(viewOf(choosing, ANNA).toString()).contains(PENGUIN);
    assertThat(viewOf(drawing, CARLA).toString()).contains(PENGUIN);
    for (PictureWhispers state : List.of(choosing, drawing, describing)) {
      assertThat(List.of(BEN, DENNIS, EVA, FINN))
          .allSatisfy(
              player -> assertThat(viewOf(state, player).toString()).doesNotContain(PENGUIN));
      assertThat(spectatorViewOf(state).toString()).doesNotContain(PENGUIN);
    }
  }

  @Test
  void theTelevisionShowsThatCarlaIsDoneAndNeitherPictureNorSentence() {
    PictureWhispersView view = spectatorViewOf(drawAndFinish(passingIn(SIX), CARLA, 1));

    assertThat(view.done()).containsExactly("Carla");
    assertThat(view.players())
        .containsExactlyInAnyOrderElementsOf(
            SIX.stream()
                .map(player -> new PictureWhispersPlayer(player.value(), teamOf(player)))
                .toList());
    assertThat(view.offer()).isNull();
    assertThat(view.task()).isNull();
  }

  @Test
  void whileChoosingEveryoneSeesWhoHasChosenButNoLongerWhoWasRemoved() {
    catalog.holds(numberedSentences(30));
    PictureWhispers round = leave(choose(startedInCircle(FOUR), CARLA, 3), DENNIS);

    PictureWhispersView view = spectatorViewOf(round);

    assertThat(view.done()).containsExactly("Carla");
    assertThat(view.players())
        .extracting(PictureWhispersPlayer::nickname)
        .containsExactlyInAnyOrder("Anna", "Ben", "Carla");
  }

  @Test
  void everyPhaseIsReadBackFromItsSavedFormUnchanged() {
    PictureWhispers choosing = choose(startedWithPenguinForAnna(), ANNA, 2);
    PictureWhispers drawing = draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state();
    PictureWhispers describing =
        act(timeUp(drawing), BEN, RoundAction.ANSWER, "Ein Kellner", 2).state();
    PictureWhispers over = playedToTheEnd(passingIn(FOUR));

    for (PictureWhispers state : List.of(choosing, drawing, describing, over)) {
      assertThat(JSON.readValue(JSON.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }

  @Test
  void itsPresentationSaysThatItTakesFourPlayers() {
    assertThat(type.presentation().description()).contains("Geht ab 4 Spielern.");
  }
}
