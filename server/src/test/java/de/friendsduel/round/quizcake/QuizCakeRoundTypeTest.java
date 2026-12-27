package de.friendsduel.round.quizcake;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.quizcake.QuizCakeEffect.QuizCakeRevealed;
import de.friendsduel.round.quizcake.QuizCakeView.QuizCakePick;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** Anna and Ben play for Red, Carla and Dirk for Blue. */
class QuizCakeRoundTypeTest {

  private static final Instant START = Instant.parse("2026-12-27T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final List<String> THREE = List.of("t0", "t1", "t2");

  private final PlannedQuizCatalog catalog = new PlannedQuizCatalog(8);
  private final QuizCakeRoundType type = new QuizCakeRoundType(catalog);
  private Instant now = START;
  private QuizCake state;
  private List<RoundEffect> effects = List.of();

  @Test
  void theSixTopicsWithTheMostWishesMakeTheCake() {
    start(type.defaultSettings(), TEAMS);
    assertThat(view(ANNA).phase()).isEqualTo("voting");

    wish(ANNA, 7, 6, 5);
    wish(BEN, 7, 4);
    wish(CARLA, 3, 2);
    // Taken back again, so it counts no longer.
    wish(DIRK, 0, 0);
    assertThat(view(ANNA).vote().own()).containsExactly(5, 6, 7);
    assertThat(view(ANNA).vote().topics().get(7).wishes()).isEqualTo(2);
    List.of(ANNA, BEN, CARLA, DIRK).forEach(player -> act(player, RoundAction.ANSWER, null));

    assertThat(view(ANNA).phase()).isEqualTo("choosing");
    assertThat(view(ANNA).topics())
        .containsExactly("Thema 2", "Thema 3", "Thema 4", "Thema 5", "Thema 6", "Thema 7");
  }

  @Test
  void aPlayerHasThreeWishesAndIsDoneAfterwards() {
    start(type.defaultSettings(), TEAMS);
    wish(ANNA, 0, 1, 2);

    assertThatThrownBy(() -> wish(ANNA, 3))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du hast schon drei Themen gewählt.");
    act(ANNA, RoundAction.ANSWER, null);
    assertThat(type.allows(state, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(view(BEN).finished()).containsExactly("Anna");
  }

  @Test
  void withoutAnyWishChanceFillsTheCakeWhenTheTimeIsUp() {
    start(type.defaultSettings(), TEAMS);

    timeUp();

    assertThat(view(ANNA).phase()).isEqualTo("choosing");
    assertThat(view(ANNA).topics()).hasSize(6).doesNotHaveDuplicates();
  }

  @Test
  void theTopicsOfTheAdminArePlayedWithoutAVote() {
    startWithRedFirst(settings(4));

    assertThat(view(CARLA).phase()).isEqualTo("choosing");
    assertThat(view(CARLA).topics()).containsExactly("Thema 0", "Thema 1", "Thema 2");
    assertThat(view(CARLA).chooser()).isEqualTo("Anna");
    assertThat(type.allows(state, BEN, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(state, CARLA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void theTeamAtTurnGetsThePieceAndTenPointsTheOtherFive() {
    startWithRedFirst(settings(4));
    choose(1);

    answer(true, true);

    QuizCakeView revealed = view(CARLA);
    assertThat(revealed.phase()).isEqualTo("revealing");
    assertThat(revealed.reveal().pieceFor()).isEqualTo(Team.RED);
    assertThat(revealed.cakes())
        .containsEntry(Team.RED, List.of(1))
        .containsEntry(Team.BLUE, List.of());
    assertThat(revealed.roundPoints()).containsEntry(Team.RED, 10).containsEntry(Team.BLUE, 5);
    assertThat(effects)
        .containsExactly(
            new ForEveryone(
                new QuizCakeRevealed(Map.of(Team.RED, 10, Team.BLUE, 5), Team.RED, List.of())));
    assertThat(catalog.asked()).containsExactly("t1-0");

    timeUp();
    assertThat(view(CARLA).teamAtTurn()).isEqualTo(Team.BLUE);
    assertThat(view(CARLA).chooser()).isEqualTo("Carla");
    assertThat(view(CARLA).questionNumber()).isEqualTo(2);
  }

  @Test
  void theOtherTeamTakesThePieceIfOnlyItKnowsTheAnswer() {
    startWithRedFirst(settings(4));
    choose(1);

    answer(false, true);

    assertThat(view(ANNA).reveal().pieceFor()).isEqualTo(Team.BLUE);
    assertThat(view(ANNA).cakes()).containsEntry(Team.BLUE, List.of(1));
    assertThat(state.roundPoints()).containsEntry(Team.RED, 0).containsEntry(Team.BLUE, 5);
  }

  @Test
  void aPieceIsNotWonTwice() {
    startWithRedFirst(settings(4));
    choose(1);
    answer(true, false);
    timeUp();
    choose(1);

    answer(true, false);

    assertThat(view(ANNA).reveal().pieceFor()).isNull();
    assertThat(view(ANNA).cakes()).containsEntry(Team.RED, List.of(1));
    assertThat(state.roundPoints()).containsEntry(Team.RED, 15);
    timeUp();
    assertThatThrownBy(() -> choose(1))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Thema könnt ihr nicht wählen.");
  }

  @Test
  void ofTwoDifferentAnswersInATeamTheEarlierOneCounts() {
    startWithRedFirst(settings(4));
    choose(0);
    pick(ANNA, right());
    pick(BEN, wrong());
    pick(CARLA, wrong());
    pick(DIRK, right());

    assertThat(state.roundPoints()).containsEntry(Team.RED, 10).containsEntry(Team.BLUE, 0);
  }

  @Test
  void theMajorityOfATeamCounts() {
    Nickname eva = new Nickname("Eva");
    startWithRedFirst(
        settings(4), Map.of(Team.RED, List.of(ANNA, BEN, eva), Team.BLUE, List.of(CARLA)));
    choose(0);
    pick(ANNA, wrong());
    pick(BEN, right());
    pick(eva, right());
    pick(CARLA, wrong());

    assertThat(state.roundPoints()).containsEntry(Team.RED, 10);
  }

  @Test
  void nobodySeesTheRightAnswerOrWhatTheOtherTeamTappedBeforeTheReveal() {
    startWithRedFirst(settings(4));
    choose(0);
    pick(ANNA, 2);

    assertThat(view(BEN).picks()).containsExactly(new QuizCakePick("Anna", Team.RED, 2));
    assertThat(view(CARLA).picks()).isEmpty();
    assertThat(type.viewFor(state, new Viewer.Spectator()).picks()).isEmpty();
    assertThat(view(CARLA).finished()).containsExactly("Anna");
    assertThat(view(CARLA).reveal()).isNull();
    assertThat(type.allows(state, ANNA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void withoutAnAnswerTheTimeEndsTheQuestionAndWithoutATopicChanceChoosesOne() {
    startWithRedFirst(settings(4));

    timeUp();
    assertThat(view(ANNA).phase()).isEqualTo("answering");
    timeUp();

    assertThat(view(ANNA).reveal().teamOptions()).isEmpty();
    assertThat(state.roundPoints()).containsEntry(Team.RED, 0).containsEntry(Team.BLUE, 0);
  }

  @Test
  void aFullCakeBringsTwentyPointsMoreAndTheOtherTeamStillGetsItsTurn() {
    startWithRedFirst(settings(20));
    for (int piece = 0; piece < 3; piece++) {
      choose(piece);
      answer(true, false);
      if (piece < 2) {
        timeUp();
        choose(piece);
        answer(false, false);
        timeUp();
      }
    }

    assertThat(view(ANNA).reveal().justFull()).containsExactly(Team.RED);
    assertThat(state.roundPoints()).containsEntry(Team.RED, 50);
    timeUp();
    assertThat(view(ANNA).teamAtTurn()).isEqualTo(Team.BLUE);
    choose(0);
    answer(false, true);
    timeUp();

    assertThat(type.pointsOnceOver(state)).contains(Map.of(Team.RED, 50, Team.BLUE, 10));
  }

  @Test
  void theRoundEndsAfterItsLastQuestion() {
    startWithRedFirst(settings(4));
    for (int question = 0; question < 4; question++) {
      assertThat(type.pointsOnceOver(state)).isEmpty();
      timeUp();
      timeUp();
      timeUp();
    }

    assertThat(type.pointsOnceOver(state)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void whoLeavesIsNotWaitedFor() {
    startWithRedFirst(settings(4));
    leave(ANNA);
    assertThat(view(BEN).chooser()).isEqualTo("Ben");
    choose(0);
    pick(BEN, right());
    pick(CARLA, wrong());

    leave(DIRK);

    assertThat(view(BEN).phase()).isEqualTo("revealing");
    leave(CARLA);
    timeUp();
    assertThat(view(BEN).teamAtTurn()).isEqualTo(Team.RED);
    leave(BEN);
    assertThat(type.pointsOnceOver(state)).isPresent();
  }

  @Test
  void aTopicSwitchedOffInTheMeantimeEndsTheRound() {
    startWithRedFirst(settings(4));
    catalog.switchOff();

    choose(0);

    assertThat(type.pointsOnceOver(state)).isPresent();
  }

  @Test
  void theStateSurvivesStoringInEveryPhase() {
    start(type.defaultSettings(), TEAMS);
    wish(ANNA, 1, 2);
    act(BEN, RoundAction.ANSWER, null);
    assertStoredUnchanged();
    timeUp();
    assertStoredUnchanged();
    timeUp();
    pick(ANNA, 1);
    assertStoredUnchanged();
    timeUp();
    assertStoredUnchanged();
  }

  @Test
  void settingsOutsideTheLimitsAreRejected() {
    assertThatThrownBy(() -> settings(5)).isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new QuizCakeSettings(4, false, List.of("t0", "t1"), null, 20, 10))
        .hasMessage("Bitte wähle 3 bis 6 Themen für die Torte.");
    assertThatThrownBy(() -> new QuizCakeSettings(4, true, List.of("t0"), null, 20, 10))
        .hasMessage("Bitte gib mindestens 3 Themen zur Wahl.");
    assertThatThrownBy(() ->
            type.checkSettings(
                new QuizCakeSettings(4, false, List.of("t0", "t1", "weg"), null, 20, 10)))
        .hasMessage("Dieses Thema gibt es im Katalog nicht.");
  }

  private static QuizCakeSettings settings(int questions) {
    return new QuizCakeSettings(questions, false, THREE, null, 20, 10);
  }

  private void start(QuizCakeSettings settings, Map<Team, List<Nickname>> teams) {
    state = type.start(settings, new RoundStart(teams, now, 1));
  }

  private void startWithRedFirst(QuizCakeSettings settings) {
    startWithRedFirst(settings, TEAMS);
  }

  private void startWithRedFirst(QuizCakeSettings settings, Map<Team, List<Nickname>> teams) {
    for (long seed = 0; state == null || state.first() != Team.RED; seed++) {
      state = type.start(settings, new RoundStart(teams, now, seed));
    }
  }

  private void wish(Nickname player, int... topics) {
    for (int topic : topics) {
      act(player, RoundAction.SUGGEST, topic);
    }
  }

  private void choose(int piece) {
    act(new Nickname(view(ANNA).chooser()), RoundAction.ANSWER, piece);
  }

  private void answer(boolean redRight, boolean blueRight) {
    pick(ANNA, redRight ? right() : wrong());
    pick(BEN, redRight ? right() : wrong());
    pick(CARLA, blueRight ? right() : wrong());
    pick(DIRK, blueRight ? right() : wrong());
  }

  private int right() {
    return state.optionsShown().indexOf(PlannedQuizCatalog.RIGHT);
  }

  private int wrong() {
    return (right() + 1) % 4;
  }

  private void pick(Nickname player, int option) {
    act(player, RoundAction.ANSWER, option);
  }

  private void act(Nickname player, RoundAction action, Integer choice) {
    now = now.plusMillis(100);
    var input = new RoundInput(null, choice);
    assertThat(type.allows(state, player, action)).isTrue();
    type.checkInput(state, player, action, input);
    take(type.handle(state, new PlayerActed(player, action, input, now)));
  }

  private void timeUp() {
    now = type.timeLimit(state).orElseThrow().end();
    take(type.handle(state, new TimeUp(now)));
  }

  private void leave(Nickname player) {
    take(type.handle(state, new PlayerLeft(player, now)));
  }

  private void take(RoundStep<QuizCake> step) {
    state = step.state();
    effects = step.effects();
  }

  private QuizCakeView view(Nickname player) {
    return type.viewFor(state, new Viewer.Player(player, state.teamOf(player)));
  }

  private void assertStoredUnchanged() {
    JsonMapper json = JsonMapper.builder().build();
    assertThat(json.readValue(json.writeValueAsString(state), QuizCake.class)).isEqualTo(state);
  }
}
