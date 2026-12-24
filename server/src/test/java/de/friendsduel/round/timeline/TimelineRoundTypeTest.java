package de.friendsduel.round.timeline;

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
import de.friendsduel.round.timeline.TimelineEffect.TimelineMisplaced;
import de.friendsduel.round.timeline.TimelineEffect.TimelineRevealed;
import de.friendsduel.round.timeline.TimelineView.TimelineLineCard;
import de.friendsduel.timeline.TimelineCard;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

/** Anna and Ben play for Red, Carla and Dirk for Blue. */
class TimelineRoundTypeTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final TimelineSettings FOUR_CARDS =
      new TimelineSettings(4, null, null, 30, 15, 10, 5);

  // The middle year, 1950, lies on the line from the start; the others follow in this order.
  private final PlannedTimelineCatalog catalog =
      new PlannedTimelineCatalog(1900, 1980, 1950, 1920, 2000);
  private final TimelineRoundType type = new TimelineRoundType(catalog);
  private Instant now = START;
  private Timeline state;
  private List<RoundEffect> effects = List.of();

  @Test
  void theCardFromTheMiddleOfTheYearsLiesOpenAndAllDealtCardsCountAsPlayed() {
    startWithRedFirst(TEAMS);

    assertThat(state.line()).extracting(TimelineCard::year).containsExactly(1950);
    assertThat(state.deck()).extracting(TimelineCard::year).containsExactly(1900, 1980, 1920, 2000);
    assertThat(catalog.played()).hasSize(5);
  }

  @Test
  void theMajorityOfTheTeamPlacesTheCardForTenPointsAndTheOtherTeamIsNext() {
    startWithRedFirst(TEAMS);

    lock(ANNA, 0);
    assertThat(view(ANNA).phase()).isEqualTo("placing");
    lock(BEN, 0);

    TimelineView revealed = view(CARLA);
    assertThat(revealed.phase()).isEqualTo("revealing");
    assertThat(revealed.reveal().scorer()).isEqualTo(Team.RED);
    assertThat(revealed.reveal().position()).isZero();
    assertThat(revealed.line()).extracting(TimelineLineCard::year).containsExactly(1900, 1950);
    assertThat(effects).containsExactly(new ForEveryone(new TimelineRevealed(Team.RED, 10)));

    timeUp();

    assertThat(view(CARLA).teamAtTurn()).isEqualTo(Team.BLUE);
    assertThat(view(CARLA).cardNumber()).isEqualTo(2);
    assertThat(state.roundPoints()).containsEntry(Team.RED, 10).containsEntry(Team.BLUE, 0);
  }

  @Test
  void ofTwoEquallyWishedGapsTheEarlierTipCounts() {
    startWithRedFirst(TEAMS);
    tip(ANNA, 0);
    now = now.plusSeconds(2);
    tip(BEN, 1);
    now = now.plusSeconds(2);
    // Logging in what she was for already keeps the moment of the tip.
    lock(ANNA, 0);

    lock(BEN, 1);

    assertThat(view(ANNA).reveal().scorer()).isEqualTo(Team.RED);
  }

  @Test
  void aTipCanBeChangedUntilItIsLoggedIn() {
    startWithRedFirst(TEAMS);
    tip(ANNA, 1);
    tip(ANNA, 0);
    lock(ANNA, 0);
    tip(ANNA, 1);

    assertThat(state.tips()).extracting(TimelineTip::gap).containsExactly(0);
    assertThat(type.allows(state, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(state, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(type.allows(state, CARLA, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void whenTheTimeIsUpTipsThatAreNotLoggedInCountToo() {
    startWithRedFirst(TEAMS);
    tip(BEN, 0);

    timeUp();

    assertThat(view(ANNA).reveal().scorer()).isEqualTo(Team.RED);
  }

  @Test
  void aWrongFirstCardCannotBeStolenBecauseOnlyTheRightGapIsLeft() {
    startWithRedFirst(TEAMS);

    lockBothOfRed(1);

    assertThat(view(ANNA).phase()).isEqualTo("revealing");
    assertThat(view(ANNA).reveal().scorer()).isNull();
    assertThat(view(ANNA).line()).extracting(TimelineLineCard::year).containsExactly(1900, 1950);
  }

  @Test
  void withoutAnyTipOnTheFirstCardTheOtherTeamMayStealIt() {
    startWithRedFirst(TEAMS);

    timeUp();

    assertThat(view(CARLA).phase()).isEqualTo("stealing");
    assertThat(view(CARLA).wrongGap()).isNull();
  }

  @Test
  void aWrongCardIsStolenForFivePointsWithoutTheWrongGapBeingOpenAnyMore() {
    startWithRedFirst(TEAMS);
    lockBothOfRed(0);
    timeUp();

    lock(CARLA, 0);
    lock(DIRK, 0);

    assertThat(effects).containsExactly(new ForEveryone(new TimelineMisplaced(Team.BLUE)));
    TimelineView stealing = view(ANNA);
    assertThat(stealing.phase()).isEqualTo("stealing");
    assertThat(stealing.teamAtTurn()).isEqualTo(Team.RED);
    assertThat(stealing.wrongGap()).isZero();
    assertThat(stealing.points()).isEqualTo(5);
    assertThat(stealing.tips()).isEmpty();
    assertThatThrownBy(() -> check(ANNA, 0))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Lücke gibt es nicht.");

    lockBothOfRed(2);

    assertThat(view(ANNA).reveal().scorer()).isEqualTo(Team.RED);
    assertThat(view(ANNA).reveal().placer()).isEqualTo(Team.BLUE);
    assertThat(state.roundPoints()).containsEntry(Team.RED, 15).containsEntry(Team.BLUE, 0);
  }

  @Test
  void aCardNobodyPlacesRightLiesAtItsTruePlaceWithoutPoints() {
    startWithRedFirst(TEAMS);
    lockBothOfRed(0);
    timeUp();
    timeUp();
    timeUp();

    assertThat(view(ANNA).reveal().scorer()).isNull();
    assertThat(view(ANNA).line())
        .extracting(TimelineLineCard::year)
        .containsExactly(1900, 1950, 1980);
  }

  @Test
  void inTheSecondHalfPointsCountTwice() {
    startWithRedFirst(TEAMS);
    lockBothOfRed(0);
    timeUp();
    lock(CARLA, 2);
    lock(DIRK, 2);
    timeUp();

    assertThat(view(ANNA).countsTwice()).isTrue();
    assertThat(view(ANNA).points()).isEqualTo(20);
    lockBothOfRed(3);
    assertThat(view(ANNA).points()).isEqualTo(10);
    lock(CARLA, 1);
    lock(DIRK, 1);

    assertThat(state.roundPoints()).containsEntry(Team.RED, 10).containsEntry(Team.BLUE, 20);
  }

  @Test
  void afterTheLastCardTheRoundIsOverWithThePointsOfBothTeams() {
    startWithRedFirst(TEAMS);
    while (type.pointsOnceOver(state).isEmpty()) {
      timeUp();
    }

    assertThat(type.pointsOnceOver(state)).hasValue(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(type.timeLimit(state)).isEmpty();
    assertThat(view(ANNA).line())
        .extracting(TimelineLineCard::year)
        .containsExactly(1900, 1920, 1950, 1980, 2000);
  }

  @Test
  void cardsOfTheSameYearMayLieInAnyOrder() {
    var sameYear = new TimelineRoundType(new PlannedTimelineCatalog(1980, 1980, 1990, 2000, 1970));
    for (int gap = 0; gap <= 1; gap++) {
      Timeline round = redFirst(sameYear, TEAMS);
      // The line holds 1980, and the first card to place is the other one of 1980.
      assertThat(round.card().year()).isEqualTo(1980);
      assertThat(round.fits(gap)).isTrue();
    }
  }

  @Test
  void beforeTheRevealNeitherViewsNorEffectsShowYearFactOrSourceOfAnyOpenCard() {
    startWithRedFirst(TEAMS);
    var json = JsonMapper.builder().build();
    while (type.pointsOnceOver(state).isEmpty()) {
      List<TimelineCard> hidden =
          state
              .deck()
              .subList(
                  view(ANNA).reveal() == null ? state.current() : state.current() + 1,
                  state.deck().size());
      List<TimelineView> views =
          List.of(view(ANNA), view(CARLA), type.viewFor(state, new Viewer.Spectator()));
      String sent = json.writeValueAsString(views) + json.writeValueAsString(effects);
      for (TimelineCard card : hidden) {
        assertThat(sent)
            .doesNotContain(String.valueOf(card.year()))
            .doesNotContain(card.fact())
            .doesNotContain(card.source());
      }
      timeUp();
    }
  }

  @Test
  void aTeamWithoutPlayersIsSkippedAndNobodySteals() {
    startWithRedFirst(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of()));

    lock(ANNA, 0);
    timeUp();

    assertThat(view(ANNA).teamAtTurn()).isEqualTo(Team.RED);
    lock(ANNA, 0);
    assertThat(view(ANNA).phase()).isEqualTo("revealing");
    assertThat(view(ANNA).reveal().scorer()).isNull();
  }

  @Test
  void whenTheLastOneStillThinkingLeavesTheTipsOfTheOthersDecide() {
    startWithRedFirst(TEAMS);
    lock(ANNA, 0);

    leave(BEN);

    assertThat(view(ANNA).reveal().scorer()).isEqualTo(Team.RED);
  }

  @Test
  void whenTheWholeTeamAtTurnLeavesTheOtherTeamPlacesItsCard() {
    startWithRedFirst(TEAMS);
    leave(ANNA);
    leave(BEN);

    assertThat(view(CARLA).phase()).isEqualTo("placing");
    assertThat(view(CARLA).teamAtTurn()).isEqualTo(Team.BLUE);
    leave(CARLA);
    leave(DIRK);
    assertThat(type.pointsOnceOver(state)).isPresent();
  }

  @Test
  void withoutCardsTheRoundIsOverAtOnceAndNotOffered() {
    var empty = new TimelineRoundType(new PlannedTimelineCatalog());

    Timeline round = empty.start(empty.defaultSettings(), new RoundStart(TEAMS, START, 1));

    assertThat(empty.offered()).isFalse();
    assertThat(empty.pointsOnceOver(round)).isPresent();
    assertThat(empty.viewFor(round, new Viewer.Spectator()).card()).isNull();
  }

  @ParameterizedTest
  @ValueSource(ints = {2, 5, 14})
  void anOddOrImpossibleNumberOfCardsIsRejected(int cards) {
    assertThatThrownBy(() -> new TimelineSettings(cards, null, null, 30, 15, 10, 5))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void onlyAPackOfTheCatalogUnderItsNameIsAccepted() {
    type.checkSettings(new TimelineSettings(4, "musik", "Musik", 30, 15, 10, 5));

    assertThatThrownBy(
            () -> type.checkSettings(new TimelineSettings(4, "mond", "Mond", 30, 15, 10, 5)))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    assertThatThrownBy(
            () -> type.checkSettings(new TimelineSettings(4, "musik", "Mond", 30, 15, 10, 5)))
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  private void startWithRedFirst(Map<Team, List<Nickname>> teams) {
    state = redFirst(type, teams);
  }

  private static Timeline redFirst(TimelineRoundType type, Map<Team, List<Nickname>> teams) {
    for (long seed = 0; ; seed++) {
      Timeline round = type.start(FOUR_CARDS, new RoundStart(teams, START, seed));
      if (round.first() == Team.RED) {
        return round;
      }
    }
  }

  private void lockBothOfRed(int gap) {
    lock(ANNA, gap);
    lock(BEN, gap);
  }

  private void tip(Nickname player, int gap) {
    take(
        type.handle(
            state, new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(null, gap), now)));
  }

  private void lock(Nickname player, int gap) {
    check(player, gap);
    take(
        type.handle(
            state, new PlayerActed(player, RoundAction.ANSWER, new RoundInput(null, gap), now)));
  }

  private void check(Nickname player, int gap) {
    type.checkInput(state, player, RoundAction.ANSWER, new RoundInput(null, gap));
  }

  private void timeUp() {
    now = type.timeLimit(state).orElseThrow().end();
    take(type.handle(state, new TimeUp(now)));
  }

  private void leave(Nickname player) {
    take(type.handle(state, new PlayerLeft(player, now)));
  }

  private void take(RoundStep<Timeline> step) {
    state = step.state();
    effects = step.effects();
  }

  private TimelineView view(Nickname player) {
    Team team = TEAMS.get(Team.RED).contains(player) ? Team.RED : Team.BLUE;
    return type.viewFor(state, new Viewer.Player(player, team));
  }
}
