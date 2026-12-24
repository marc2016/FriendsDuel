package de.friendsduel.round.picturewhispers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.picturewhispers.PictureWhispersChoices.PictureWhispersChoicePack;
import de.friendsduel.round.picturewhispers.PictureWhispersEffect.PictureWhispersStepShown;
import de.friendsduel.round.picturewhispers.PictureWhispersEffect.PictureWhispersVotesShown;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersPhase;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersPlayer;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersShownStep;
import de.friendsduel.round.picturewhispers.PictureWhispersView.PictureWhispersTask;
import de.friendsduel.whisper.WhisperPack;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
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

  private RoundStep<PictureWhispers> wakeUp(PictureWhispers state) {
    return type.handle(state, new WakeUp(type.wakeUpAt(state).orElseThrow()));
  }

  private static List<Record> effectsOf(RoundStep<PictureWhispers> step) {
    return step.effects().stream().map(RoundEffect::content).toList();
  }

  // Every step of the shown chain appears, until the vote or the result.
  private PictureWhispers shownToTheLastStep(PictureWhispers showing) {
    PictureWhispers round = showing;
    while (viewOf(round, ANNA).phase() == PictureWhispersPhase.SHOWING) {
      round = wakeUp(round).state();
    }
    return round;
  }

  // Plays the rest of the round without any more votes.
  private PictureWhispers untilOver(PictureWhispers round) {
    PictureWhispers rest = round;
    while (viewOf(rest, ANNA).phase() != PictureWhispersPhase.OVER) {
      rest = shownToTheLastStep(timeUp(rest));
    }
    return rest;
  }

  // Each team votes this often for steps of the other team in the whole round.
  private PictureWhispers overWithVotes(PictureWhispers voting, int byRed, int byBlue) {
    PictureWhispers round = voting;
    int openOfRed = byRed;
    int openOfBlue = byBlue;
    while (viewOf(round, ANNA).phase() != PictureWhispersPhase.OVER) {
      List<PictureWhispersShownStep> steps = viewOf(round, ANNA).chain().steps();
      for (Nickname voter : voting.circle()) {
        boolean red = teamOf(voter) == Team.RED;
        if ((red ? openOfRed : openOfBlue) > 0) {
          int step = steps.size();
          while (steps.get(step - 1).team() == teamOf(voter)) {
            step--;
          }
          round = vote(round, voter, step);
          openOfRed -= red ? 1 : 0;
          openOfBlue -= red ? 0 : 1;
        }
      }
      if (viewOf(round, ANNA).phase() == PictureWhispersPhase.VOTING) {
        round = timeUp(round);
      }
      round = shownToTheLastStep(timeUp(round));
    }
    return round;
  }

  private PictureWhispers votingIn(List<Nickname> circle) {
    return shownToTheLastStep(playedToTheEnd(passingIn(circle)));
  }

  private PictureWhispers vote(PictureWhispers state, Nickname player, Integer step) {
    return act(state, player, RoundAction.SUGGEST, null, step).state();
  }

  // Everybody votes for the step with this number, or for another one if it is their own.
  private PictureWhispers everyoneVotes(PictureWhispers voting, int step, int instead) {
    PictureWhispers round = voting;
    for (Nickname player : voting.circle()) {
      boolean own = Objects.equals(viewOf(round, player).chain().ownStep(), step);
      round = vote(round, player, own ? instead : step);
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

  // The platform takes a removed player who may still act for one whose time is up.
  @Test
  void whoIsRemovedWhileChoosingMayNotChooseAnyMoreSoThatTheOthersKeepTheirTime() {
    catalog.holds(numberedSentences(30));

    PictureWhispers without = leave(startedInCircle(SIX), FINN);

    assertThat(type.allows(without, FINN, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(without, BEN, RoundAction.SUGGEST)).isTrue();
    assertThat(viewOf(without, BEN).phase()).isEqualTo(PictureWhispersPhase.CHOOSING);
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
  void withFourPlayersEachOfTheFourChainsHasFourStepsAndThenTheFirstIsShown() {
    PictureWhispers round = playedToTheEnd(passingIn(FOUR));

    assertThat(round.chains()).hasSize(4).allMatch(chain -> chain.steps().size() == 4);
    assertThat(viewOf(round, ANNA).phase()).isEqualTo(PictureWhispersPhase.SHOWING);
    assertThat(type.pointsOnceOver(round)).isEmpty();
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
  void theChainOfAnnaAppearsStepByStepAndNobodyGetsTheNextStepBefore() {
    PictureWhispers showing = playedToTheEnd(passingIn(SIX));
    List<Nickname> players = List.of(ANNA, CARLA, BEN, DENNIS, EVA);
    List<Integer> secondsBefore = List.of(3, 4, 3, 4);

    for (int shown = 1; shown <= players.size(); shown++) {
      List<PictureWhispersShownStep> steps = spectatorViewOf(showing).chain().steps();
      assertThat(steps)
          .extracting(PictureWhispersShownStep::player)
          .containsExactlyElementsOf(
              players.subList(0, shown).stream().map(Nickname::value).toList());
      assertThat(steps.getLast().team()).isEqualTo(teamOf(players.get(shown - 1)));
      for (Nickname player : SIX) {
        assertThat(viewOf(showing, player).chain().steps()).hasSize(shown);
      }
      assertThat(type.timeLimit(showing)).isEmpty();
      if (shown < players.size()) {
        Instant next = type.wakeUpAt(showing).orElseThrow();
        assertThat(next)
            .isEqualTo(
                T0.plusSeconds(
                    5 + secondsBefore.subList(0, shown).stream().mapToInt(i -> i).sum()));
        showing = wakeUp(showing).state();
      }
    }

    var chain = spectatorViewOf(showing).chain();
    assertThat(chain.owner()).isEqualTo("Anna");
    assertThat(chain.number()).isEqualTo(1);
    assertThat(chain.count()).isEqualTo(6);
    assertThat(chain.stepCount()).isEqualTo(5);
    assertThat(chain.steps().get(0).sentence()).isEqualTo(PENGUIN);
    assertThat(chain.steps().get(1).strokes()).containsExactly("1:2:0a0b");
    assertThat(chain.steps().get(2).sentence()).isEqualTo("Ein Kellner");
  }

  @Test
  void onceTheLastStepHasStoodEveryoneHas20SecondsToVote() {
    PictureWhispers voting = votingIn(SIX);

    assertThat(viewOf(voting, ANNA).phase()).isEqualTo(PictureWhispersPhase.VOTING);
    assertThat(viewOf(voting, ANNA).chain().steps()).hasSize(5);
    assertThat(secondsIn(voting)).isEqualTo(20);
    assertThat(type.wakeUpAt(voting)).isEmpty();
    assertThat(SIX)
        .allSatisfy(
            player -> assertThat(type.allows(voting, player, RoundAction.SUGGEST)).isTrue());
  }

  @Test
  void nobodyMayVoteForTheirOwnStep() {
    PictureWhispers voting = votingIn(SIX);

    assertThatThrownBy(() -> vote(voting, CARLA, 2))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist dein eigener Schritt.");
    assertThat(viewOf(voting, CARLA).chain().ownStep()).isEqualTo(2);
    assertThat(viewOf(voting, FINN).chain().ownStep()).isNull();
    assertThat(spectatorViewOf(voting).chain().ownStep()).isNull();
  }

  @Test
  void theStartSentenceCannotBeVotedFor() {
    PictureWhispers voting = votingIn(SIX);

    assertThatThrownBy(() -> vote(voting, CARLA, 1))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Startsatz steht nicht zur Wahl.");
  }

  @Test
  void aStepThatTheChainDoesNotHaveIsRejected() {
    PictureWhispers voting = votingIn(FOUR);

    for (Integer number : Arrays.asList(null, 0, 5)) {
      assertThatThrownBy(() -> vote(voting, ANNA, number))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Diesen Schritt gibt es nicht.");
    }
  }

  @Test
  void untilTheVoteIsOverOthersOnlySeeThatCarlaHasVoted() {
    PictureWhispers voting = vote(votingIn(SIX), CARLA, 3);

    assertThat(viewOf(voting, CARLA).chain().ownVote()).isEqualTo(3);
    assertThat(type.allows(voting, CARLA, RoundAction.SUGGEST)).isFalse();
    assertThat(viewOf(voting, ANNA).chain().ownVote()).isNull();
    assertThat(viewOf(voting, ANNA).done()).containsExactly("Carla");
    assertThat(viewOf(voting, ANNA).chain().steps())
        .allSatisfy(step -> assertThat(step.votes()).isNull());
    assertThat(spectatorViewOf(voting).chain().ownVote()).isNull();
  }

  @Test
  void onceTheLastPlayerHasVotedEveryoneSeesAtOnceHowManyVotesEachStepHas() {
    PictureWhispers result = everyoneVotes(votingIn(SIX), 3, 2);

    for (PictureWhispersView view : List.of(viewOf(result, FINN), spectatorViewOf(result))) {
      assertThat(view.phase()).isEqualTo(PictureWhispersPhase.RESULT);
      assertThat(view.chain().steps())
          .extracting(PictureWhispersShownStep::votes)
          .containsExactly(0, 1, 5, 0, 0);
    }
    assertThat(secondsIn(result)).isEqualTo(6);
    assertThat(type.resultEndsAt(result)).contains(type.timeLimit(result).orElseThrow().end());
    assertThat(type.allows(result, ANNA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void afterTheResultTheNextChainFollowsAndAfterTheLastOneTheRoundIsOver() {
    PictureWhispers round = votingIn(FOUR);

    for (int chain = 1; chain <= 4; chain++) {
      assertThat(viewOf(round, ANNA).chain().number()).isEqualTo(chain);
      assertThat(type.pointsOnceOver(round)).isEmpty();
      PictureWhispers result = timeUp(round);
      assertThat(viewOf(result, ANNA).phase()).isEqualTo(PictureWhispersPhase.RESULT);
      round = shownToTheLastStep(timeUp(result));
    }

    assertThat(viewOf(round, ANNA).phase()).isEqualTo(PictureWhispersPhase.OVER);
    assertThat(viewOf(round, ANNA).chain()).isNull();
    assertThat(type.pointsOnceOver(round)).contains(Map.of());
  }

  @Test
  void whoeverIsRemovedIsNoLongerWaitedForInTheVote() {
    PictureWhispers round = votingIn(FOUR);
    for (Nickname player : List.of(ANNA, CARLA, BEN)) {
      round = vote(round, player, 4);
    }

    PictureWhispers without = leave(round, DENNIS);

    assertThat(type.allows(round, DENNIS, RoundAction.SUGGEST)).isTrue();
    assertThat(viewOf(without, ANNA).phase()).isEqualTo(PictureWhispersPhase.RESULT);
    assertThat(viewOf(without, ANNA).chain().steps().getLast().votes()).isEqualTo(3);
  }

  @Test
  void whoOnlyFindsTheirOwnStepBesideTheStartSentenceIsNotWaitedFor() {
    // Only Carla draws, so that the chain of Anna has two steps and all others have one.
    PictureWhispers round = draw(passingIn(FOUR), CARLA, 1, "1:2:0a0b").state();
    while (viewOf(round, ANNA).phase() == PictureWhispersPhase.PASSING) {
      round = timeUp(round);
    }
    PictureWhispers voting = shownToTheLastStep(round);

    assertThat(type.allows(voting, CARLA, RoundAction.SUGGEST)).isFalse();
    assertThat(viewOf(voting, CARLA).done()).containsExactly("Carla");
    for (Nickname player : List.of(ANNA, BEN, DENNIS)) {
      voting = vote(voting, player, 2);
    }
    assertThat(viewOf(voting, ANNA).phase()).isEqualTo(PictureWhispersPhase.RESULT);
  }

  @Test
  void ifAChainHasOnlyItsStartSentenceTheResultWithoutVotesFollowsAtOnce() {
    PictureWhispers round = passingIn(FOUR);
    while (viewOf(round, ANNA).phase() == PictureWhispersPhase.PASSING) {
      round = timeUp(round);
    }

    PictureWhispers result = wakeUp(round).state();

    assertThat(viewOf(result, ANNA).phase()).isEqualTo(PictureWhispersPhase.RESULT);
    assertThat(viewOf(result, ANNA).chain().steps())
        .extracting(PictureWhispersShownStep::votes)
        .containsExactly(0);
  }

  @Test
  void amongTeamsOfThreeOnlyTheTwoVotesOfTheOtherTeamCount() {
    PictureWhispers round = votingIn(SIX);
    for (Nickname player : List.of(ANNA, BEN, DENNIS)) {
      round = vote(round, player, 2);
    }

    assertThat(type.pointsOnceOver(untilOver(round))).contains(Map.of(Team.BLUE, 2));
  }

  @Test
  void theVotesOfTheSmallerTeamCountAsIfItWereAsLargeAsTheOther() {
    PictureWhispers round = overWithVotes(votingIn(List.of(ANNA, CARLA, BEN, DENNIS, EVA)), 4, 4);

    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 6, Team.BLUE, 4));
  }

  @Test
  void onlyTheSumOfTheWholeRoundIsRoundedAndHalvesAreRoundedUp() {
    PictureWhispers round = votingIn(List.of(ANNA, CARLA, BEN, DENNIS, EVA));
    for (int chain = 1; chain <= 3; chain++) {
      int stepOfRed =
          viewOf(round, CARLA).chain().steps().stream()
                  .skip(1)
                  .map(PictureWhispersShownStep::team)
                  .toList()
                  .indexOf(Team.RED)
              + 2;
      round = shownToTheLastStep(timeUp(timeUp(vote(round, CARLA, stepOfRed))));
    }

    assertThat(type.pointsOnceOver(untilOver(round))).contains(Map.of(Team.RED, 5));
  }

  @Test
  void ifTheOtherTeamHasNoPlayersThereAreNoPoints() {
    catalog.holds(numberedSentences(30));
    List<Nickname> onlyRed = List.of(ANNA, BEN, EVA, new Nickname("Greta"));
    PictureWhispers round = timeUp(startedWith(Map.of(Team.RED, onlyRed)));
    round = everyoneVotes(shownToTheLastStep(playedToTheEnd(round)), 2, 3);

    assertThat(type.pointsOnceOver(untilOver(round))).contains(Map.of());
  }

  @Test
  void eachStepThatAppearsIsAMomentOfTheShow() {
    PictureWhispers passing = passingIn(FOUR);
    while (viewOf(passing, ANNA).passNumber() < 3) {
      passing = timeUp(passing);
    }
    passing = draw(passing, DENNIS, 3, "1:2:0a0b").state();

    RoundStep<PictureWhispers> first =
        type.handle(passing, new TimeUp(type.timeLimit(passing).orElseThrow().end()));
    RoundStep<PictureWhispers> second = wakeUp(first.state());

    assertThat(effectsOf(first)).containsExactly(new PictureWhispersStepShown(1));
    assertThat(effectsOf(second)).containsExactly(new PictureWhispersStepShown(2));
    assertThat(effectsOf(wakeUp(second.state()))).isEmpty();
  }

  @Test
  void theResultIsAMomentOfTheShowForThePlayersWithTheMostVotes() {
    PictureWhispers voting = votingIn(FOUR);
    PictureWhispers round = vote(vote(vote(voting, ANNA, 2), CARLA, 3), BEN, 2);

    RoundStep<PictureWhispers> tied = act(round, DENNIS, RoundAction.SUGGEST, null, 3);
    RoundStep<PictureWhispers> withoutVotes =
        type.handle(voting, new TimeUp(type.timeLimit(voting).orElseThrow().end()));

    assertThat(effectsOf(tied))
        .containsExactly(new PictureWhispersVotesShown(List.of("Carla", "Ben")));
    assertThat(effectsOf(withoutVotes)).containsExactly(new PictureWhispersVotesShown(List.of()));
  }

  @Test
  void everyPhaseIsReadBackFromItsSavedFormUnchanged() {
    PictureWhispers choosing = choose(startedWithPenguinForAnna(), ANNA, 2);
    PictureWhispers drawing = draw(passingIn(SIX), CARLA, 1, "1:2:0a0b0c0d").state();
    PictureWhispers describing =
        act(timeUp(drawing), BEN, RoundAction.ANSWER, "Ein Kellner", 2).state();
    PictureWhispers showing = playedToTheEnd(passingIn(FOUR));
    PictureWhispers voting = vote(shownToTheLastStep(showing), ANNA, 2);
    PictureWhispers result = timeUp(voting);
    PictureWhispers over = untilOver(result);

    for (PictureWhispers state :
        List.of(choosing, drawing, describing, showing, voting, result, over)) {
      assertThat(JSON.readValue(JSON.writeValueAsString(state), type.stateType())).isEqualTo(state);
    }
  }

  @Test
  void itsPresentationSaysThatItTakesFourPlayers() {
    assertThat(type.presentation().description()).contains("Geht ab 4 Spielern.");
  }
}
