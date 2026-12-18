package de.friendsduel.round.bluffgame;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.bluff.BluffPack;
import de.friendsduel.bluff.BluffQuestion;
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
import de.friendsduel.round.bluffgame.BluffGameChoices.BluffGamePack;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameAuthorsShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameBluffed;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameTruthShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVoted;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVotesShown;
import de.friendsduel.round.bluffgame.BluffGameEffect.BluffGameVotingStarted;
import de.friendsduel.round.bluffgame.BluffGameView.BluffGameAnswer;
import de.friendsduel.round.bluffgame.BluffGameView.BluffGameRevealedAnswer;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import tools.jackson.databind.json.JsonMapper;

class BluffGameRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> FOUR_PLAYERS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final RoundStart START = new RoundStart(FOUR_PLAYERS, ROUND_START, 1);
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_BEN = new Viewer.Player(BEN, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);
  private static final Viewer SPECTATOR = new Viewer.Spectator();

  static final BluffQuestion POEMPEL =
      new BluffQuestion(
          "bl-sp-0001",
          "sprache",
          "Was ist ein „Pömpel“?",
          "Saugglocke",
          List.of("Pümpel", "Abflussreiniger"),
          List.of("Bierkrug", "Ofenhaken", "Seemannsknoten", "Kinderkreisel", "Kartoffelstampfer"),
          "Duden online",
          "leicht");
  static final BluffQuestion KNUST =
      new BluffQuestion(
          "bl-sp-0043",
          "sprache",
          "Wie heißt das Endstück eines Brotlaibs in Hamburg?",
          "Knust",
          List.of("Knuust"),
          List.of("Knubbel", "Krüstel", "Bödchen", "Stupp"),
          "Duden online",
          "mittel");

  private final PlannedBluffCatalog catalog = new PlannedBluffCatalog();
  private final BluffGameRoundType bluffGame = new BluffGameRoundType(catalog);

  @Test
  void theBluffQuizIsOfferedOnlyWhileTheCatalogHasSelectableQuestions() {
    catalog.names(new BluffPack("sprache", "Wörter & Sprache", 125));
    assertThat(bluffGame.offered()).isTrue();

    catalog.names(new BluffPack("sprache", "Wörter & Sprache", 0));
    assertThat(bluffGame.offered()).isFalse();
  }

  @Test
  void aNewEntryStartsWith5QuestionsFromAllPacks60And30SecondsAnd10Plus5Points() {
    assertThat(bluffGame.defaultSettings())
        .isEqualTo(new BluffGameSettings(5, null, null, 60, 30, 10, 5));
  }

  static Stream<Arguments> invalidSettings() {
    String questions = "Die Zahl der Fragen muss zwischen 1 und 10 liegen.";
    String bluff = "Die Zeit zum Bluffen muss zwischen 20 und 180 Sekunden liegen.";
    String vote = "Die Zeit zum Abstimmen muss zwischen 10 und 90 Sekunden liegen.";
    String truth = "Die Punkte für die Wahrheit müssen zwischen 1 und 100 liegen.";
    String fooled = "Die Punkte je hereingelegtem Spieler müssen zwischen 1 und 100 liegen.";
    return Stream.of(
        Arguments.of(
            (Runnable) () -> new BluffGameSettings(0, null, null, 60, 30, 10, 5), questions),
        Arguments.of(
            (Runnable) () -> new BluffGameSettings(11, null, null, 60, 30, 10, 5), questions),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 19, 30, 10, 5), bluff),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 181, 30, 10, 5), bluff),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 60, 9, 10, 5), vote),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 60, 91, 10, 5), vote),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 60, 30, 0, 5), truth),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 60, 30, 101, 5), truth),
        Arguments.of((Runnable) () -> new BluffGameSettings(5, null, null, 60, 30, 10, 0), fooled),
        Arguments.of(
            (Runnable) () -> new BluffGameSettings(5, null, null, 60, 30, 10, 101), fooled));
  }

  @ParameterizedTest
  @MethodSource("invalidSettings")
  void invalidSettingsAreRejectedWithTheReason(Runnable settings, String message) {
    assertThatThrownBy(settings::run).isInstanceOf(RejectionException.class).hasMessage(message);
  }

  @Test
  void anUnknownPackIsRejectedAndAPackWithoutQuestionsStaysValid() {
    catalog.names(new BluffPack("sprache", "Wörter & Sprache", 0));

    bluffGame.checkSettings(new BluffGameSettings(3, "sprache", "Wörter & Sprache", 45, 20, 10, 5));
    assertThatThrownBy(() ->
            bluffGame.checkSettings(new BluffGameSettings(3, "musik", "Musik", 45, 20, 10, 5)))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    assertThat(bluffGame.settingsChoices())
        .contains(
            new BluffGameChoices(List.of(new BluffGamePack("sprache", "Wörter & Sprache", false))));
  }

  @Test
  void theRoundTakesItsQuestionsFromTheCatalogAndMarksThemAsAsked() {
    BluffGame round = started();

    assertThat(catalog.pickedPack).isEmpty();
    assertThat(catalog.pickedCount).isEqualTo(5);
    assertThat(catalog.markedAsAsked).containsExactly("bl-sp-0001", "bl-sp-0043");
    assertThat(round.phase())
        .isEqualTo(
            new BluffPhase.Bluffing(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(60))));
  }

  @Test
  void withoutQuestionsTheRoundEndsAtOnceWithoutPoints() {
    BluffGame round = bluffGame.start(bluffGame.defaultSettings(), START);

    assertThat(bluffGame.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void everyParticipantMayBluffOnceAndTheVoteStartsWhenAllHaveBluffed() {
    BluffGame round = started();
    RoundStep<BluffGame> first = bluffGame.handle(round, answer(ANNA, "Klobürste", 1));

    assertThat(effectsOf(first)).containsExactly(new BluffGameBluffed("Anna"));
    assertThat(bluffGame.allows(first.state(), ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(bluffGame.allows(first.state(), BEN, RoundAction.ANSWER)).isTrue();
    assertThat(bluffGame.allows(first.state(), new Nickname("Eve"), RoundAction.ANSWER)).isFalse();

    BluffGame all = everyoneBluffed(round);

    assertThat(all.phase()).isInstanceOf(BluffPhase.Voting.class);
    assertThat(((BluffPhase.Voting) all.phase()).ballot()).hasSize(5);
    assertThat(bluffGame.timeLimit(all))
        .contains(new TimeLimit(ROUND_START.plusSeconds(4), ROUND_START.plusSeconds(34)));
  }

  @Test
  void aBluffThatHitsTheTruthIsNotTakenAndTheBlufferSeesTheHint() {
    BluffGame round = started();
    RoundStep<BluffGame> step = bluffGame.handle(round, answer(BEN, "Pümpel", 1));

    assertThat(step.effects()).isEmpty();
    assertThat(step.state().bluffs()).isEmpty();
    assertThat(bluffGame.allows(step.state(), BEN, RoundAction.ANSWER)).isTrue();
    assertThat(bluffGame.viewFor(step.state(), AS_BEN).ownHint())
        .isEqualTo("Das ist die richtige Antwort! Denk dir eine andere aus.");
    assertThat(bluffGame.viewFor(step.state(), AS_ANNA).ownHint()).isNull();
    assertThat(JSON.writeValueAsString(bluffGame.viewFor(step.state(), AS_ANNA)))
        .doesNotContain("Pümpel", "Saugglocke");

    BluffGame bluffed = bluffGame.handle(step.state(), answer(BEN, "Saugglocken", 2)).state();
    assertThat(bluffed.bluffs()).isEmpty();
    bluffed = bluffGame.handle(bluffed, answer(BEN, "Sitzsack", 3)).state();
    assertThat(bluffGame.viewFor(bluffed, AS_BEN).ownHint()).isNull();
    assertThat(bluffGame.viewFor(bluffed, AS_BEN).ownBluff()).isEqualTo("Sitzsack");
  }

  @Test
  void aBluffLongerThan40CharactersIsRejected() {
    BluffGame round = started();

    assertThatThrownBy(() ->
            bluffGame.checkInput(
                round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(41), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
    bluffGame.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(40), null));
  }

  @Test
  void whenTheTimeIsUpTheVoteStartsWithTheBluffsThereAreFilledWithDecoys() {
    BluffGame round = bluffGame.handle(started(), answer(ANNA, "Klobürste", 1)).state();
    RoundStep<BluffGame> step = bluffGame.handle(round, new TimeUp(ROUND_START.plusSeconds(60)));

    assertThat(effectsOf(step)).containsExactly(new BluffGameVotingStarted(5));
    List<BallotAnswer> ballot = ((BluffPhase.Voting) step.state().phase()).ballot();
    assertThat(ballot).extracting(BallotAnswer::kind).containsOnlyOnce(BallotAnswer.Kind.BLUFF);
    assertThat(ballot).filteredOn(answer -> answer.kind() == BallotAnswer.Kind.DECOY).hasSize(3);
  }

  @Test
  void theVoteRevealsNothingButTheOwnAnswerAndWhoVoted() throws Exception {
    BluffGame voting = everyoneBluffed(started());
    BluffGame oneVote =
        bluffGame.handle(voting, suggest(CARLA, numberOf(voting, "Saugglocke"), 10)).state();

    for (Viewer viewer : List.of(AS_ANNA, AS_BEN, SPECTATOR)) {
      BluffGameView view = bluffGame.viewFor(oneVote, viewer);
      String json = JSON.writeValueAsString(view);
      assertThat(json).doesNotContain("truth", "decoy", "Duden", "Pümpel", "Abflussreiniger");
      assertThat(json).doesNotContain("\"authors\"");
      assertThat(view.voted()).containsExactly("Carla");
      assertThat(view.ownVote()).isNull();
      assertThat(view.reveal()).isNull();
      assertThat(view.ballot()).hasSize(5);
    }
    BluffGameView anna = bluffGame.viewFor(oneVote, AS_ANNA);
    assertThat(anna.ballot())
        .filteredOn(BluffGameAnswer::own)
        .extracting(BluffGameAnswer::text)
        .containsExactly("Klobürste");
    assertThat(bluffGame.viewFor(oneVote, AS_CARLA).ownVote())
        .isEqualTo(numberOf(voting, "Saugglocke"));
    assertThat(bluffGame.viewFor(oneVote, SPECTATOR).ballot()).noneMatch(BluffGameAnswer::own);
  }

  @Test
  void votesForTheOwnAnswerOrForNoAnswerAreRejected() {
    BluffGame voting = everyoneBluffed(started());

    assertThatThrownBy(() ->
            bluffGame.checkInput(
                voting,
                ANNA,
                RoundAction.SUGGEST,
                new RoundInput(null, numberOf(voting, "Klobürste"))))
        .hasMessage("Das ist deine eigene Antwort.");
    assertThatThrownBy(
            () -> bluffGame.checkInput(voting, ANNA, RoundAction.SUGGEST, new RoundInput(null, 9)))
        .hasMessage("Diese Antwort gibt es nicht.");
    assertThatThrownBy(() ->
            bluffGame.checkInput(voting, ANNA, RoundAction.SUGGEST, new RoundInput(null, null)))
        .hasMessage("Diese Antwort gibt es nicht.");
  }

  @Test
  void theRevealComesInThreeStepsAndThenTheNextQuestionBegins() throws Exception {
    BluffGame voting = everyoneBluffed(started());
    int truth = numberOf(voting, "Saugglocke");
    int annas = numberOf(voting, "Klobürste");
    BluffGame round = voting;
    round = bluffGame.handle(round, suggest(ANNA, truth, 10)).state();
    round = bluffGame.handle(round, suggest(BEN, annas, 11)).state();
    round = bluffGame.handle(round, suggest(CARLA, annas, 12)).state();
    RoundStep<BluffGame> revealed = bluffGame.handle(round, suggest(DIRK, truth, 13));
    Instant start = ROUND_START.plusSeconds(13);

    assertThat(effectsOf(revealed))
        .containsExactly(new BluffGameVoted("Dirk"), new BluffGameVotesShown(4));
    BluffGame stepOne = revealed.state();
    assertThat(bluffGame.wakeUpAt(stepOne)).contains(start.plusSeconds(5));
    assertThat(bluffGame.timeLimit(stepOne)).contains(new TimeLimit(start, start.plusSeconds(18)));
    BluffGameView.BluffGameReveal one = bluffGame.viewFor(stepOne, SPECTATOR).reveal();
    assertThat(one.step()).isEqualTo(1);
    assertThat(one.truth()).isNull();
    assertThat(one.answers()).allMatch(answer -> answer.authors() == null && answer.kind() == null);
    assertThat(JSON.writeValueAsString(one)).doesNotContain("Duden", "Pümpel");
    assertThat(revealedAnswer(one, annas).voters())
        .extracting(BluffGameView.BluffGamePlayer::nickname)
        .containsExactly("Ben", "Carla");

    RoundStep<BluffGame> authors = bluffGame.handle(stepOne, new WakeUp(start.plusSeconds(5)));
    assertThat(effectsOf(authors))
        .containsExactly(new BluffGameAuthorsShown(Map.of("Anna", List.of("Ben", "Carla"))));
    BluffGameView.BluffGameReveal two = bluffGame.viewFor(authors.state(), SPECTATOR).reveal();
    assertThat(revealedAnswer(two, annas).authors())
        .extracting(BluffGameView.BluffGamePlayer::nickname)
        .containsExactly("Anna");
    assertThat(revealedAnswer(two, truth).kind()).isNull();
    assertThat(two.source()).isNull();
    assertThat(bluffGame.wakeUpAt(authors.state())).contains(start.plusSeconds(10));

    RoundStep<BluffGame> truthShown =
        bluffGame.handle(authors.state(), new WakeUp(start.plusSeconds(10)));
    Map<Team, Integer> points = Map.of(Team.RED, 15, Team.BLUE, 10);
    assertThat(effectsOf(truthShown)).containsExactly(new BluffGameTruthShown(points));
    BluffGameView.BluffGameReveal three = bluffGame.viewFor(truthShown.state(), AS_BEN).reveal();
    assertThat(three.truth()).isEqualTo("Saugglocke");
    assertThat(three.source()).isEqualTo("Duden online");
    assertThat(three.points()).isEqualTo(points);
    assertThat(revealedAnswer(three, truth).kind()).isEqualTo("truth");
    assertThat(revealedAnswer(three, annas).points()).isEqualTo(5);
    assertThat(bluffGame.wakeUpAt(truthShown.state())).isEmpty();
    assertThat(bluffGame.viewFor(truthShown.state(), AS_BEN).roundPoints()).isEqualTo(points);

    BluffGame next =
        bluffGame.handle(truthShown.state(), new TimeUp(start.plusSeconds(18))).state();
    assertThat(next.current()).isEqualTo(1);
    assertThat(next.phase()).isInstanceOf(BluffPhase.Bluffing.class);
    assertThat(bluffGame.viewFor(next, AS_ANNA).ownBluff()).isNull();
    assertThat(bluffGame.viewFor(next, AS_ANNA).question()).contains("Brotlaibs");
  }

  @Test
  void afterTheLastQuestionTheRoundGivesItsPointsToTheEvening() {
    BluffGame round = started();
    for (int question = 0; question < 2; question++) {
      round = bluffGame.handle(round, new TimeUp(ROUND_START)).state();
      round = bluffGame.handle(round, new TimeUp(ROUND_START)).state();
      assertThat(bluffGame.pointsOnceOver(round)).isEmpty();
      round = bluffGame.handle(round, new TimeUp(ROUND_START)).state();
    }

    assertThat(round.phase()).isInstanceOf(BluffPhase.Over.class);
    assertThat(bluffGame.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void aPlayerRemovedWhileBluffingLosesTheBluffAndIsNoLongerAwaited() {
    BluffGame round = started();
    round = bluffGame.handle(round, answer(ANNA, "Klobürste", 1)).state();
    round = bluffGame.handle(round, answer(BEN, "Sitzsack", 2)).state();
    round = bluffGame.handle(round, answer(CARLA, "Lockenwickler", 3)).state();

    RoundStep<BluffGame> step =
        bluffGame.handle(round, new PlayerLeft(ANNA, ROUND_START.plusSeconds(4)));
    assertThat(step.state().phase()).isInstanceOf(BluffPhase.Bluffing.class);
    assertThat(step.state().bluffs()).extracting(PlayerBluff::player).containsExactly(BEN, CARLA);

    step = bluffGame.handle(step.state(), new PlayerLeft(DIRK, ROUND_START.plusSeconds(5)));
    assertThat(step.state().phase()).isInstanceOf(BluffPhase.Voting.class);
  }

  @Test
  void aPlayerRemovedWhileVotingIsNoLongerAwaitedAndTheBluffStaysWithoutPoints() {
    BluffGame voting = everyoneBluffed(started());
    int annas = numberOf(voting, "Klobürste");
    BluffGame round = voting;
    round = bluffGame.handle(round, suggest(BEN, annas, 10)).state();
    round = bluffGame.handle(round, suggest(CARLA, annas, 11)).state();
    round = bluffGame.handle(round, suggest(DIRK, annas, 12)).state();

    BluffGame revealed =
        bluffGame.handle(round, new PlayerLeft(ANNA, ROUND_START.plusSeconds(13))).state();

    assertThat(revealed.phase()).isInstanceOf(BluffPhase.Revealing.class);
    assertThat(((BluffPhase.Revealing) revealed.phase()).ballot())
        .extracting(BallotAnswer::text)
        .contains("Klobürste");
    assertThat(revealed.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void aRunningRoundIsSavedAndReadWithAllItHolds() throws Exception {
    BluffGame voting = everyoneBluffed(started());
    BluffGame round =
        bluffGame.handle(voting, suggest(CARLA, numberOf(voting, "Saugglocke"), 10)).state();
    round = bluffGame.handle(round, new TimeUp(ROUND_START.plusSeconds(34))).state();
    round = bluffGame.handle(round, new WakeUp(ROUND_START.plusSeconds(39))).state();
    BluffGame hit = bluffGame.handle(started(), answer(BEN, "Pümpel", 1)).state();

    for (BluffGame state : List.of(voting, round, hit)) {
      String json = JSON.writeValueAsString(state);
      assertThat(JSON.readValue(json, BluffGame.class)).isEqualTo(state);
    }
  }

  private BluffGame started() {
    catalog.offers(POEMPEL, KNUST);
    return bluffGame.start(bluffGame.defaultSettings(), START);
  }

  private BluffGame everyoneBluffed(BluffGame round) {
    round = bluffGame.handle(round, answer(ANNA, "Klobürste", 1)).state();
    round = bluffGame.handle(round, answer(BEN, "Sitzsack", 2)).state();
    round = bluffGame.handle(round, answer(CARLA, "Lockenwickler", 3)).state();
    return bluffGame.handle(round, answer(DIRK, "Spucknapf", 4)).state();
  }

  private static int numberOf(BluffGame round, String text) {
    List<BallotAnswer> ballot = ((BluffPhase.Voting) round.phase()).ballot();
    return ballot.stream()
        .filter(answer -> answer.text().equals(text))
        .findFirst()
        .orElseThrow()
        .number();
  }

  private static BluffGameRevealedAnswer revealedAnswer(
      BluffGameView.BluffGameReveal reveal, int number) {
    return reveal.answers().stream()
        .filter(answer -> answer.number() == number)
        .findFirst()
        .orElseThrow();
  }

  private static List<Record> effectsOf(RoundStep<BluffGame> step) {
    return step.effects().stream().map(RoundEffect::content).toList();
  }

  private static PlayerActed answer(Nickname player, String text, int second) {
    return new PlayerActed(
        player, RoundAction.ANSWER, new RoundInput(text, null), ROUND_START.plusSeconds(second));
  }

  private static PlayerActed suggest(Nickname player, int choice, int second) {
    return new PlayerActed(
        player, RoundAction.SUGGEST, new RoundInput(null, choice), ROUND_START.plusSeconds(second));
  }
}
