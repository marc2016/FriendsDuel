package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.connection.SeatKey;
import de.friendsduel.room.Nickname;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresSeatKeyStoreTest {

  private final PostgresSeatKeyStore store =
      new PostgresSeatKeyStore(JdbcClient.create(TestDatabase.createFresh().migratedDataSource()));

  @Test
  void savedSeatKeysComeBackAsTheyWereSaved() {
    var ofAnna = new SeatKey("key-of-anna", "ABCDE", new Nickname("Anna"), false);
    var ofRemovedBen = new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), true);

    store.save(ofAnna);
    store.save(ofRemovedBen);

    assertThat(store.all()).containsExactlyInAnyOrder(ofAnna, ofRemovedBen);
  }

  @Test
  void aSeatKeySavedAgainComesBackAsItWasSavedLast() {
    store.save(new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), false));
    var ofRemovedBen = new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), true);

    store.save(ofRemovedBen);

    assertThat(store.all()).containsExactly(ofRemovedBen);
  }

  @Test
  void aDeletedSeatKeyIsNoLongerAmongTheSavedOnes() {
    var ofAnna = new SeatKey("key-of-anna", "ABCDE", new Nickname("Anna"), false);
    store.save(ofAnna);
    store.save(new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), false));

    store.delete("key-of-ben");

    assertThat(store.all()).containsExactly(ofAnna);
  }

  @Test
  void theSeatKeysOfADeletedRoomAreNoLongerAmongTheSavedOnes() {
    var inAnotherRoom = new SeatKey("key-of-cleo", "FGHJK", new Nickname("Cleo"), false);
    store.save(new SeatKey("key-of-anna", "ABCDE", new Nickname("Anna"), false));
    store.save(new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), true));
    store.save(inAnotherRoom);

    store.deleteKeysOfRoom("ABCDE");

    assertThat(store.all()).containsExactly(inAnotherRoom);
  }
}
