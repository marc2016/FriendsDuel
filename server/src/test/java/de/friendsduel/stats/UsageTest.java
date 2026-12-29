package de.friendsduel.stats;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.BuzzForPointsRound;
import de.friendsduel.room.InMemoryRoomStore;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class UsageTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");

  private final ArtificialTime time = new ArtificialTime();
  private final UsageStore store = mock(UsageStore.class);
  private final Usage usage = new Usage(store, time);
  private final RoomRegistry rooms =
      new RoomRegistry(new InMemoryRoomStore(), time, List.of(usage));

  @Test
  void aRoomCountsWithThePeopleInItButNotItsBots() {
    String code = rooms.open(ANNA, Team.RED, null).code();
    rooms.change(code, room -> room.withBotAddedBy(ANNA, Team.BLUE, BotLevel.EASY));
    rooms.change(code, room -> room.joinedBy(BEN, Team.BLUE));
    rooms.change(code, room -> room.leftBy(BEN, time.instant(), BuzzForPointsRound::start).room());

    verify(store).addRoom(any(), eq(time.instant()), eq(1));
    verify(store).notePlayers(any(), eq(2));
    verifyNoMoreInteractions(store);
  }

  @Test
  void aGamePlayedToItsEndIsFinished() {
    Room playing = rooms.change(openRoomWithAGame(), UsageTest::inItsRound);

    verify(store).addGame(playing.match().evening(), 0, "buzzForPoints", time.instant());
    verify(store, never()).endGame(any(), anyInt(), any());

    rooms.change(playing.code(), UsageTest::buzzedByBen);

    verify(store).endGame(playing.match().evening(), 0, GameEnd.FINISHED);
  }

  @Test
  void aSkippedGameIsSkippedAndDeletingItsRoomLaterChangesNothing() {
    Room playing = rooms.change(openRoomWithAGame(), UsageTest::inItsRound);

    rooms.change(playing.code(), room -> room.withRoundSkippedBy(ANNA, Instant.EPOCH));
    rooms.delete(playing.code());

    verify(store).endGame(playing.match().evening(), 0, GameEnd.SKIPPED);
    verify(store, never()).endGame(any(), anyInt(), eq(GameEnd.ABANDONED));
  }

  @Test
  void aGameLeftForAnotherIsSkippedAndTheNewOneCountsOnceItStarts() {
    Room playing = rooms.change(openRoomWithAGame(), UsageTest::inItsRound);

    Room changed =
        rooms.change(
            playing.code(),
            room ->
                room.withGameChangedBy(
                    ANNA,
                    "turnForPoints",
                    Map.of("points", 10),
                    time.instant(),
                    8,
                    BuzzForPointsRound::start));

    verify(store).endGame(playing.match().evening(), 0, GameEnd.SKIPPED);
    verify(store, never()).endGame(eq(changed.match().evening()), anyInt(), any());

    rooms.change(
        playing.code(),
        room -> room.withNextRoundStartedBy(ANNA, time.instant(), BuzzForPointsRound::start));

    verify(store).addGame(changed.match().evening(), 0, "turnForPoints", time.instant());
  }

  @Test
  void aGameWhoseRoomIsDeletedIsAbandoned() {
    Room playing = rooms.change(openRoomWithAGame(), UsageTest::inItsRound);

    rooms.delete(playing.code());

    verify(store).endGame(playing.match().evening(), 0, GameEnd.ABANDONED);
  }

  @Test
  void whatCannotBeRecordedIsLoggedAndTheRoomStillOpens(CapturedOutput output) {
    doThrow(new IllegalStateException("database gone")).when(store).addRoom(any(), any(), anyInt());

    Room room = rooms.open(ANNA, Team.RED, null);

    assertThat(rooms.contains(room.code())).isTrue();
    assertThat(output.getOut()).contains("could not be recorded").contains("database gone");
  }

  @Test
  void everyDayOfThePeriodIsListedByTheClockInGermany() {
    // 20:00 in UTC and three hours and a half later it is already the next day in Berlin.
    time.advanceBy(Duration.ofMinutes(210));
    LocalDate first = LocalDate.of(2026, 11, 23);
    when(store.firstDay(any())).thenReturn(Optional.of(first));
    when(store.daysFrom(eq(first), any()))
        .thenReturn(List.of(new UsageDay(LocalDate.of(2026, 11, 25), 2, 9)));

    UsageStatistics week = usage.ofTheLastDays(7);

    assertThat(week.perDay())
        .extracting(day -> day.day().getDayOfMonth(), UsageDay::rooms, UsageDay::players)
        .containsExactly(
            tuple(23, 0, 0),
            tuple(24, 0, 0),
            tuple(25, 2, 9),
            tuple(26, 0, 0),
            tuple(27, 0, 0),
            tuple(28, 0, 0),
            tuple(29, 0, 0));
  }

  @Test
  void anUnknownPeriodIsRejected() {
    assertThatThrownBy(() -> usage.ofTheLastDays(100_000)).isInstanceOf(RejectionException.class);
    verifyNoInteractions(store);
  }

  private String openRoomWithAGame() {
    String code = rooms.open(ANNA, Team.RED, null).code();
    return rooms
        .change(
            code,
            room ->
                room.joinedBy(BEN, Team.BLUE)
                    .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10)))
        .code();
  }

  private static Room inItsRound(Room room) {
    return room.startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
  }

  private static Room buzzedByBen(Room room) {
    return room.withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH).room();
  }
}
