package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.connection.SeatKey;
import de.friendsduel.room.Nickname;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class H2SeatKeyStoreTest {

  private final H2SeatKeyStore store =
      new H2SeatKeyStore(
          JdbcClient.create(
              new DriverManagerDataSource(
                  "jdbc:h2:mem:" + UUID.randomUUID() + ";DB_CLOSE_DELAY=-1")));

  @Test
  void savedSeatKeysComeBackAsTheyWereSaved() {
    var ofAnna = new SeatKey("key-of-anna", "ABCDE", new Nickname("Anna"), false);
    var ofRemovedBen = new SeatKey("key-of-ben", "ABCDE", new Nickname("Ben"), true);

    store.save(ofAnna);
    store.save(ofRemovedBen);

    assertThat(store.all()).containsExactlyInAnyOrder(ofAnna, ofRemovedBen);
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
