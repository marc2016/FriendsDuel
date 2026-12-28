package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class RatingTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CLEO = new Nickname("Cleo");
  private static final Instant START = Instant.EPOCH;
  private static final Instant OVER = START.plusSeconds(100);
  private static final Instant RATING_ENDS = OVER.plusSeconds(8);
  private static final RatingSettings ASKED = new RatingSettings(true, 8);

  @Test
  void aNewRoomDoesNotAskForRatings() {
    Room after = played(evening(2, RatingSettings.DEFAULT));

    assertThat(after.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(after.isRatingOpen()).isFalse();
    assertThat(after.mayRate(ANNA)).isFalse();
  }

  @Test
  void onlyTheRoomAdminSetsWhetherAndHowLongThePlayersRate() {
    Room lobby = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);

    assertThat(lobby.withRatingSettingsSetBy(ANNA, ASKED).ratings()).isEqualTo(ASKED);
    assertThatThrownBy(() -> lobby.withRatingSettingsSetBy(BEN, ASKED))
        .hasMessage("Das darf nur der Raum-Admin.");
    for (int seconds : new int[] {4, 31}) {
      assertThatThrownBy(
              () -> lobby.withRatingSettingsSetBy(ANNA, new RatingSettings(true, seconds)))
          .hasMessage("Die Zeit zum Bewerten muss zwischen 5 und 30 Sekunden liegen.");
    }
  }

  @Test
  void afterAGameItsPlayersCanRateItForTheTimeSet() {
    Room after = played(evening(2, ASKED));

    assertThat(after.rating().game()).isEqualTo("buzzForPoints");
    assertThat(after.ratingEndsAt()).contains(RATING_ENDS);
    assertThat(after.mayRate(ANNA)).isTrue();
    assertThat(closedAt(after, RATING_ENDS.minusMillis(1)).isRatingOpen()).isTrue();
    assertThat(closedAt(after, RATING_ENDS).isRatingOpen()).isFalse();
  }

  @Test
  void afterTheLastGameThePlayersRateItToo() {
    Room after = played(evening(1, ASKED));

    assertThat(after.phase()).isEqualTo(RoomPhase.RESULT);
    assertThat(rated(after, BEN, 4).rating().answers())
        .containsExactly(new GameRating.Answer(BEN, 4));
    assertThat(after.withNewEveningPreparedBy(ANNA).rating()).isNull();
  }

  @Test
  void onceEveryoneAnsweredTheRatingEnds() {
    Room after = rated(played(evening(2, ASKED)), ANNA, 5);
    assertThat(after.isRatingOpen()).isTrue();
    assertThat(after.mayRate(ANNA)).isFalse();

    Room done = rated(after, BEN, null);

    assertThat(done.isRatingOpen()).isFalse();
    assertThatThrownBy(() -> rated(done, BEN, 3))
        .hasMessage("Gerade kannst du kein Spiel bewerten.");
  }

  @Test
  void onlyOneToFiveStarsCount() {
    Room after = played(evening(2, ASKED));

    assertThatThrownBy(() -> rated(after, ANNA, 0)).hasMessage("Bitte gib 1 bis 5 Sterne.");
    assertThatThrownBy(() -> rated(after, ANNA, 6)).hasMessage("Bitte gib 1 bis 5 Sterne.");
  }

  @Test
  void whoJoinsAfterTheGameDoesNotRateItAndHoldsNobodyUp() {
    Room after = played(evening(2, ASKED)).joinedBy(CLEO, Team.RED);

    assertThat(after.mayRate(CLEO)).isFalse();
    assertThat(rated(rated(after, ANNA, 5), BEN, 5).isRatingOpen()).isFalse();
  }

  @Test
  void aPlayerWhoGoesAwayHoldsNobodyUp() {
    Room cleoPlaysToo = played(evening(2, ASKED, CLEO));

    Room after = rated(rated(cleoPlaysToo, ANNA, 5), BEN, 5);

    assertThat(after.isRatingOpen()).isTrue();
    assertThat(after.withPlayerAway(CLEO, OVER).isRatingOpen()).isFalse();
    assertThat(
            after
                .withPlayerRemovedBy(ANNA, CLEO, OVER, BuzzForPointsRound::start)
                .room()
                .isRatingOpen())
        .isFalse();
  }

  @Test
  void aSkippedGameIsNotRated() {
    Room skipped = evening(2, ASKED).withRoundSkippedBy(ANNA, OVER);

    assertThat(skipped.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(skipped.isRatingOpen()).isFalse();
  }

  @Test
  void theNextGameWaitsForTheRatingEvenIfEveryoneIsReady() {
    Room ready =
        played(evening(2, ASKED))
            .withReadyDeclaredBy(ANNA, OVER, BuzzForPointsRound::start)
            .withReadyDeclaredBy(BEN, OVER, BuzzForPointsRound::start);
    assertThat(ready.phase()).isEqualTo(RoomPhase.ROUND_BREAK);

    Room next = closedAt(ready, RATING_ENDS);

    assertThat(next.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(next.rating()).isNull();
  }

  @Test
  void theRoomAdminDoesNotHaveToWaitForTheRating() {
    Room next =
        played(evening(2, ASKED)).withNextRoundStartedBy(ANNA, OVER, BuzzForPointsRound::start);

    assertThat(next.phase()).isEqualTo(RoomPhase.ROUND);
    assertThat(next.isRatingOpen()).isFalse();
  }

  @Test
  void theWheelTurnsAndANewGameIsRevealedOnlyAfterTheRating() {
    Room after = played(started(lobby(3, ASKED).withEveningOrderSetBy(ANNA, EveningOrder.WHEEL)));

    assertThat(after.isInLead()).isFalse();
    assertThat(after.upcomingIsRevealed(OVER)).isFalse();
    assertThat(closedAt(after, RATING_ENDS).leadStartedAt()).contains(RATING_ENDS);
    Room hurried = after.withNextRoundStartedBy(ANNA, OVER, BuzzForPointsRound::start);
    assertThat(hurried.isInLead()).isTrue();
    assertThat(hurried.isRatingOpen()).isFalse();
  }

  @Test
  void aSurpriseStaysHiddenDuringTheRating() {
    Room after =
        played(started(lobby(3, ASKED).withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE)));

    assertThat(after.isHiddenFrom(1, Optional.of(BEN), OVER)).isTrue();
  }

  @Test
  void whileTheEveningIsPausedTheRatingStaysOpenAndEndsAfterwards() {
    Room paused = played(evening(2, ASKED)).pausedBy(ANNA, OVER.plusSeconds(1));
    assertThat(paused.ratingEndsAt()).isEmpty();
    assertThat(paused.mayRate(ANNA)).isFalse();
    assertThat(closedAt(paused, RATING_ENDS).isRatingOpen()).isTrue();

    Instant later = RATING_ENDS.plusSeconds(60);
    Room resumed = paused.resumedBy(ANNA, later, BuzzForPointsRound::start).room();

    assertThat(closedAt(resumed, later).isRatingOpen()).isFalse();
  }

  @Test
  void aRestartEndsTheRatingOfTheLastGame() {
    assertThat(played(evening(1, ASKED)).restartedAt(OVER, OVER).rating()).isNull();
  }

  private static Room closedAt(Room room, Instant now) {
    return room.withRatingClosedIfDue(now, BuzzForPointsRound::start).room();
  }

  private static Room rated(Room room, Nickname player, Integer stars) {
    return room.withGameRatedBy(player, stars, OVER, BuzzForPointsRound::start);
  }

  private static Room played(Room inTheRound) {
    return inTheRound.withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), OVER).room();
  }

  private static Room evening(int games, RatingSettings settings, Nickname... morePlayers) {
    Room lobby = lobby(games, settings);
    for (Nickname player : morePlayers) {
      lobby = lobby.joinedBy(player, Team.RED);
    }
    return started(lobby);
  }

  private static Room started(Room lobby) {
    Room room = lobby.startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    if (room.isInLead()) {
      room = room.withLeadEndedIfDue(room.leadEndsAt().orElseThrow()).room();
    }
    return room.withNextRoundStartedBy(ANNA, START, BuzzForPointsRound::start);
  }

  private static Room lobby(int games, RatingSettings settings) {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withRatingSettingsSetBy(ANNA, settings);
    for (int game = 0; game < games; game++) {
      room = room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10));
    }
    return room;
  }
}
