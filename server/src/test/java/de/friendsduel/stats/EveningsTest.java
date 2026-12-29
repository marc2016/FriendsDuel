package de.friendsduel.stats;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.room.BuzzForPointsRound;
import de.friendsduel.room.InMemoryRoomStore;
import de.friendsduel.room.Match;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

@ExtendWith(OutputCaptureExtension.class)
class EveningsTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final UUID ACCOUNT_OF_BEN =
      UUID.fromString("00000000-0000-0000-0000-00000000000b");

  private final ArtificialTime time = new ArtificialTime();
  private final InMemoryEveningStore store = new InMemoryEveningStore();
  private final Evenings evenings = new Evenings(store, time);

  @Test
  void anEveningReachingTheResultIsRecordedWithEverySeatItsNicknameTeamAndAccount() {
    Room lastRound = roomInItsOnlyRound();
    Room result = buzzedBy(BEN, lastRound);

    evenings.changing(lastRound, result);

    assertThat(store.added())
        .containsExactly(
            new FinishedEvening(
                result.match().evening(),
                "ABCDE",
                time.instant(),
                Map.of(Team.RED, 0, Team.BLUE, 10),
                Team.BLUE,
                List.of(
                    new EveningPlayer(ANNA, Team.RED, null),
                    new EveningPlayer(BEN, Team.BLUE, ACCOUNT_OF_BEN))));
  }

  @Test
  void aChangeOfARoomThatIsAlreadyInTheResultRecordsNothing() {
    Room result = buzzedBy(BEN, roomInItsOnlyRound());

    evenings.changing(result, result.withPlayerAway(BEN, Instant.EPOCH));

    assertThat(store.added()).isEmpty();
  }

  @Test
  void anEveningStartedBeforeEveningsHadAnIdIsNotRecorded() {
    Room lastRound = startedBeforeEveningsHadAnId(roomInItsOnlyRound());

    evenings.changing(lastRound, buzzedBy(BEN, lastRound));

    assertThat(store.added()).isEmpty();
  }

  @Test
  void anEveningThatCannotBeRecordedIsLoggedAndTheResultStillComesAndIsSaved(
      CapturedOutput output) {
    var failing =
        new Evenings(
            new InMemoryEveningStore() {
              @Override
              public void add(FinishedEvening evening) {
                throw new IllegalStateException("database gone");
              }
            },
            time);
    var roomStore = new InMemoryRoomStore();
    var rooms = new RoomRegistry(roomStore, time, List.of(failing));
    String code = rooms.open(ANNA, Team.RED, null).code();
    rooms.change(
        code,
        room ->
            room.joinedBy(BEN, Team.BLUE, null, ACCOUNT_OF_BEN)
                .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
                .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
                .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start));

    Room result = rooms.change(code, room -> buzzedBy(BEN, room));

    assertThat(output.getOut()).contains("evening could not be recorded").contains("database gone");
    assertThat(result.phase()).isEqualTo(RoomPhase.RESULT);
    assertThat(roomStore.all().getFirst().room().phase()).isEqualTo(RoomPhase.RESULT);
  }

  private static Room roomInItsOnlyRound() {
    return Room.openedBy("ABCDE", ANNA, Team.RED)
        .joinedBy(BEN, Team.BLUE, null, ACCOUNT_OF_BEN)
        .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
        .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
        .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);
  }

  private static Room buzzedBy(Nickname player, Room room) {
    return room.withRoundActionBy(player, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }

  private static Room startedBeforeEveningsHadAnId(Room room) {
    Match match = room.match();
    return new Room(
        room.code(),
        room.players(),
        room.adminHandoverAt(),
        room.nobodyConnectedSince(),
        room.playlist(),
        new Match(
            match.scores(),
            match.roundIndex(),
            match.round(),
            match.seed(),
            match.turnOrder(),
            match.ready(),
            match.pauses(),
            match.roundSkipped(),
            match.tallies(),
            match.corrections(),
            null,
            match.order()),
        room.openedAt(),
        room.lastActivityAt(),
        room.maxPlayers(),
        room.look(),
        room.order(),
        room.preview(),
        null,
        null,
        null,
        null,
        null,
        null);
  }
}
