package de.friendsduel.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.BuzzForPointsRound;
import de.friendsduel.room.InMemoryRoomStore;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RatingSettings;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class RatingsTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");

  private final ArtificialTime time = new ArtificialTime();
  private final RatingStore store = mock(RatingStore.class);
  private final RoomRegistry rooms =
      new RoomRegistry(new InMemoryRoomStore(), time, List.of(new Ratings(store, time)));

  @Test
  void everyRatingWithStarsIsStoredOnce() {
    String code = roomAfterAGame();

    rate(code, ANNA, 5);
    rate(code, BEN, 3);
    rooms.change(code, room -> room.withPlayerAway(BEN, time.instant()));

    verify(store).add("buzzForPoints", 5, time.instant());
    verify(store).add("buzzForPoints", 3, time.instant());
    verifyNoMoreInteractions(store);
  }

  @Test
  void whoDoesNotWantToRateIsNotStored() {
    rate(roomAfterAGame(), ANNA, null);

    verifyNoMoreInteractions(store);
  }

  @Test
  void whatCannotBeStoredIsLoggedAndTheGameGoesOn(CapturedOutput output) {
    doThrow(new IllegalStateException("database gone")).when(store).add(any(), anyInt(), any());
    String code = roomAfterAGame();

    rate(code, ANNA, 5);

    assertThat(rooms.find(code).mayRate(ANNA)).isFalse();
    assertThat(output.getOut()).contains("could not be recorded").contains("database gone");
  }

  private void rate(String code, Nickname player, Integer stars) {
    rooms.change(
        code,
        room -> room.withGameRatedBy(player, stars, time.instant(), BuzzForPointsRound::start));
  }

  private String roomAfterAGame() {
    String code = rooms.open(ANNA, Team.RED, null).code();
    rooms.change(code, this::afterAGame);
    return code;
  }

  private Room afterAGame(Room room) {
    return room.joinedBy(BEN, Team.BLUE)
        .withRatingSettingsSetBy(ANNA, new RatingSettings(true, 8))
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, time.instant(), 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, time.instant(), BuzzForPointsRound::start)
        .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), time.instant())
        .room();
  }
}
