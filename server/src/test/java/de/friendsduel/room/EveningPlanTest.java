package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

/** The plan of an evening: insert at a position, order (wheel) and preview (surprise). */
class EveningPlanTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.EPOCH;

  @Test
  void anEntryIsInsertedAtTheChosenPositionAndAppendedWithoutOne() {
    Room room =
        lobby()
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(20))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(30), 0)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(40), 3)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(50), null);

    assertThat(room.playlist())
        .extracting(entry -> entry.settings().get("points"))
        .containsExactly(30, 10, 20, 40, 50);
  }

  @Test
  void aPositionOutsideThePlaylistIsRejected() {
    Room room = lobby().withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(10));

    for (int position : List.of(-1, 2)) {
      assertThatThrownBy(
              () -> room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points(20), position))
          .isInstanceOf(RejectionException.class)
          .hasMessage("Diese Stelle gibt es in der Playlist nicht.");
    }
  }

  @Test
  void anEveningPlaysInAFixedOrderAndShowsItsGamesUnlessTheRoomAdminChoosesOtherwise() {
    Room room = lobby();

    assertThat(room.order()).isEqualTo(EveningOrder.FIXED);
    assertThat(room.preview()).isEqualTo(EveningPreview.SHOWN);
  }

  @Test
  void aRoomSavedBeforeEveningsHadAnOrderReadsWithTheDefaults() {
    Room saved =
        new Room(
            "ABCDE", List.of(), null, null, List.of(), null, null, null, 12, null, null, null, null,
            null, null, null, null, null);

    assertThat(saved.order()).isEqualTo(EveningOrder.FIXED);
    assertThat(saved.preview()).isEqualTo(EveningPreview.SHOWN);
  }

  @Test
  void onlyTheRoomAdminSetsOrderAndPreviewAndOnlyInTheLobby() {
    Room room = lobbyWith(2);

    assertThatThrownBy(() -> room.withEveningOrderSetBy(BEN, EveningOrder.WHEEL))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> room.withEveningPreviewSetBy(BEN, EveningPreview.SURPRISE))
        .isInstanceOf(RejectionException.class);
    Room started = room.startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    assertThatThrownBy(() -> started.withEveningOrderSetBy(ANNA, EveningOrder.WHEEL))
        .hasMessage("Während des Abends lässt sich der Ablauf nicht ändern.");

    Room set =
        room.withEveningOrderSetBy(ANNA, EveningOrder.WHEEL)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE);
    assertThat(set.order()).isEqualTo(EveningOrder.WHEEL);
    assertThat(set.preview()).isEqualTo(EveningPreview.SURPRISE);
  }

  @Test
  void theWheelShufflesTheWholePlaylistOnceFromTheChanceOfTheEvening() {
    assertThat(Match.orderOf(5, EveningOrder.FIXED, 7)).containsExactly(0, 1, 2, 3, 4);
    assertThat(Match.orderOf(5, EveningOrder.WHEEL, 7))
        .containsExactlyInAnyOrder(0, 1, 2, 3, 4)
        .isEqualTo(Match.orderOf(5, EveningOrder.WHEEL, 7));
    assertThat(
            IntStream.range(0, 20)
                .mapToObj(seed -> Match.orderOf(5, EveningOrder.WHEEL, seed))
                .distinct()
                .count())
        .isGreaterThan(10);
  }

  @Test
  void everyFieldOfTheWheelIsEquallyLikelyToComeFirst() {
    Map<Integer, Integer> firsts = new HashMap<>();
    int evenings = 20_000;
    for (long seed = 0; seed < evenings; seed++) {
      firsts.merge(Match.orderOf(4, EveningOrder.WHEEL, seed).getFirst(), 1, Integer::sum);
    }

    assertThat(firsts).containsOnlyKeys(0, 1, 2, 3);
    firsts.values().forEach(count -> assertThat(count).isBetween(4_600, 5_400));
  }

  @Test
  void withTheWheelTheRoundsFollowTheShuffledOrderWithTheirOwnMultipliers() {
    Room room = wheelEveningOf(4).withMultiplierSetBy(ANNA, 2, 3);
    List<Integer> expected = Match.orderOf(4, EveningOrder.WHEEL, 7);
    assertThat(expected).isNotEqualTo(List.of(0, 1, 2, 3));
    room = room.startedBy(ANNA, START, 7, BuzzForPointsRound::start);

    List<Integer> playedPoints = new ArrayList<>();
    Instant now = START;
    for (int round = 0; round < 4; round++) {
      now = room.leadEndsAt().orElse(now);
      room = leadEnded(room).withNextRoundStartedBy(ANNA, now, BuzzForPointsRound::start);
      int before = room.match().scores().get(Team.RED);
      room = room.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), now).room();
      playedPoints.add(room.match().scores().get(Team.RED) - before);
    }

    assertThat(playedPoints)
        .containsExactlyElementsOf(
            expected.stream()
                .map(position -> (position + 1) * 10 * (position == 2 ? 3 : 1))
                .toList());
    assertThat(room.phase()).isEqualTo(RoomPhase.RESULT);
  }

  @Test
  void withTheWheelItSpinsFiveSecondsThenTheGameIsRevealedForThreeAndThenItsCardIsAccepted() {
    Room room = wheelEveningOf(3).startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    int landed = Match.orderOf(3, EveningOrder.WHEEL, 7).getFirst();

    assertThat(room.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(room.isInLead()).isTrue();
    assertThat(room.leadSpins()).isTrue();
    assertThat(room.leadLandsAt()).contains(START.plus(Duration.ofSeconds(5)));
    assertThat(room.leadEndsAt()).contains(START.plus(Duration.ofSeconds(8)));
    assertThat(room.wheelFields()).containsExactly(0, 1, 2);

    Room early = room.withLeadEndedIfDue(START.plusMillis(7_999)).room();
    Room card = room.withLeadEndedIfDue(START.plusSeconds(8)).room();
    assertThat(early.isInLead()).isTrue();
    assertThat(card.isInLead()).isFalse();
    assertThat(card.isPaused()).isFalse();
    assertThat(card.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(card.upcomingEntry()).contains(card.playlist().get(landed));
    assertThat(card.wheelFields()).isEmpty();
    assertThat(card.allows(BEN, RoundAction.BUZZ)).isFalse();

    Room firstRound =
        card.withReadyDeclaredBy(ANNA, START.plusSeconds(9), BuzzForPointsRound::start)
            .withReadyDeclaredBy(BEN, START.plusSeconds(9), BuzzForPointsRound::start);
    assertThat(firstRound.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(firstRound.match().positionOf(0)).isEqualTo(landed);
    assertThat(firstRound.allows(BEN, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void whenARoundEndsTheWheelSpinsWithoutThePlayedEntryAndWithOneLeftItIsOnlyRevealed() {
    Room room =
        cardAccepted(
            leadEnded(wheelEveningOf(3).startedBy(ANNA, START, 7, BuzzForPointsRound::start)));
    Instant firstEnd = START.plusSeconds(20);
    room = room.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), firstEnd).room();

    int played = room.match().positionOf(0);
    assertThat(room.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(room.isInLead()).isTrue();
    assertThat(room.leadSpins()).isTrue();
    assertThat(room.leadStartedAt()).contains(firstEnd);
    assertThat(room.wheelFields()).hasSize(2).doesNotContain(played);

    room = cardAccepted(leadEnded(room));
    Instant secondEnd = START.plusSeconds(60);
    Room last = room.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), secondEnd).room();
    assertThat(last.isInLead()).isTrue();
    assertThat(last.leadSpins()).isFalse();
    assertThat(last.leadEndsAt()).contains(secondEnd.plusSeconds(3));
  }

  @Test
  void aFixedEveningWithSurprisesRevealsEachGameForThreeSecondsBeforeItsRound() {
    Room room =
        lobbyWith(2)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE)
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start);

    assertThat(room.isInLead()).isTrue();
    assertThat(room.leadSpins()).isFalse();
    assertThat(room.leadLandsAt()).contains(START);
    assertThat(room.leadEndsAt()).contains(START.plusSeconds(3));
    assertThat(room.wheelFields()).isEmpty();
  }

  @Test
  void aFixedEveningThatShowsItsGamesHasNoLead() {
    Room room = lobbyWith(2).startedBy(ANNA, START, 7, BuzzForPointsRound::start);

    assertThat(room.isInLead()).isFalse();
    assertThat(room.isPaused()).isFalse();
    assertThat(room.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void withSurprisesOthersSeeOnlyStartedGamesButTheRoomAdminSeesAll() {
    Room lobby =
        lobbyWith(3)
            .withEveningOrderSetBy(ANNA, EveningOrder.WHEEL)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE);
    for (int position = 0; position < 3; position++) {
      assertThat(lobby.isHiddenFrom(position, Optional.of(BEN), START)).isTrue();
      assertThat(lobby.isHiddenFrom(position, Optional.empty(), START)).isTrue();
      assertThat(lobby.isHiddenFrom(position, Optional.of(ANNA), START)).isFalse();
    }

    Room spinning = lobby.startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    int landed = spinning.match().positionOf(0);
    assertThat(spinning.isHiddenFrom(landed, Optional.of(BEN), START.plusSeconds(4))).isTrue();
    assertThat(spinning.isHiddenFrom(landed, Optional.of(BEN), START.plusSeconds(5))).isFalse();
    assertThat(
            IntStream.range(0, 3)
                .filter(position -> position != landed)
                .allMatch(position ->
                    spinning.isHiddenFrom(position, Optional.empty(), START.plusSeconds(5))))
        .isTrue();
  }

  @Test
  void withSurprisesTheNextGameIsRevealedOnlyAsTheWheelStopsAfterARoundAndStaysShownOnItsCard() {
    Room room =
        lobbyWith(3)
            .withEveningOrderSetBy(ANNA, EveningOrder.WHEEL)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE)
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    room = cardAccepted(leadEnded(room));
    Instant end = START.plusSeconds(20);

    Room spinning = room.withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), end).room();
    int next = spinning.match().positionOf(1);
    int last = spinning.match().positionOf(2);
    Room card = leadEnded(spinning);

    assertThat(spinning.isHiddenFrom(next, Optional.of(BEN), end.plusSeconds(4))).isTrue();
    assertThat(spinning.isHiddenFrom(next, Optional.of(BEN), end.plusSeconds(5))).isFalse();
    assertThat(card.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(card.upcomingEntry()).contains(card.playlist().get(next));
    assertThat(card.isHiddenFrom(next, Optional.of(BEN), end.plusSeconds(8))).isFalse();
    assertThat(card.isHiddenFrom(next, Optional.empty(), end.plusSeconds(8))).isFalse();
    assertThat(card.isHiddenFrom(last, Optional.of(BEN), end.plusSeconds(8))).isTrue();
  }

  @Test
  void aRoundSkippedByTheRoomAdminIsFollowedByTheLeadOfTheNextGame() {
    Room round =
        cardAccepted(
            lobbyWith(2)
                .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE)
                .startedBy(ANNA, START, 7, BuzzForPointsRound::start)
                .withLeadEndedIfDue(START.plusSeconds(3))
                .room());
    Instant skippedAt = START.plusSeconds(20);

    Room skipped = round.withRoundSkippedBy(ANNA, skippedAt);

    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(skipped.isInLead()).isTrue();
    assertThat(skipped.leadEndsAt()).contains(skippedAt.plusSeconds(3));
  }

  @Test
  void afterTheIntroEndsOrIsSkippedTheWheelSpinsBeforeTheCardOfTheFirstRound() {
    Room inIntro = wheelEveningOf(3).startedBy(ANNA, START, 7, BuzzForPointsRound::start, true);
    Instant end = inIntro.introEndsAt().orElseThrow();
    Instant skippedAt = START.plusSeconds(2);

    Room ended = inIntro.withIntroEndedIfDue(end).room();
    Room skipped = inIntro.resumedBy(ANNA, skippedAt, BuzzForPointsRound::start).room();

    assertThat(ended.leadSpins()).isTrue();
    assertThat(ended.leadStartedAt()).contains(end);
    assertThat(skipped.leadSpins()).isTrue();
    assertThat(skipped.leadStartedAt()).contains(skippedAt);
    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
  }

  @Test
  void aRestartDuringTheLeadWaitsForTheRoomAdminAndThenPlaysTheLandedRound() {
    Room spinning = wheelEveningOf(3).startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    int landed = spinning.match().positionOf(0);

    Room restarted = spinning.restartedAt(START.plusSeconds(2), START.plusSeconds(20));
    assertThat(restarted.isInLead()).isFalse();
    assertThat(restarted.isPaused()).isTrue();

    Room resumed =
        restarted
            .withPlayerBack(ANNA)
            .withPlayerBack(BEN)
            .resumedBy(ANNA, START.plusSeconds(30), BuzzForPointsRound::start)
            .room();
    assertThat(resumed.isPaused()).isFalse();
    assertThat(resumed.match().positionOf(0)).isEqualTo(landed);
  }

  private static Room cardAccepted(Room room) {
    Instant now = room.leadEndsAt().orElse(START);
    return room.withReadyDeclaredBy(ANNA, now, BuzzForPointsRound::start)
        .withReadyDeclaredBy(BEN, now, BuzzForPointsRound::start);
  }

  private static Room leadEnded(Room room) {
    return room.leadEndsAt().map(end -> room.withLeadEndedIfDue(end).room()).orElse(room);
  }

  private static Room wheelEveningOf(int entries) {
    return lobbyWith(entries).withEveningOrderSetBy(ANNA, EveningOrder.WHEEL);
  }

  private static Room lobbyWith(int entries) {
    Room room = lobby();
    for (int entry = 0; entry < entries; entry++) {
      room = room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", points((entry + 1) * 10));
    }
    return room;
  }

  private static Room lobby() {
    return Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);
  }

  private static Map<String, Object> points(int points) {
    return Map.of("points", points);
  }
}
