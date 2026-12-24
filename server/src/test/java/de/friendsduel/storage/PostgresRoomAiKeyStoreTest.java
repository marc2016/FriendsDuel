package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import de.friendsduel.bots.AiProvider;
import de.friendsduel.bots.RoomAiKey;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresRoomAiKeyStoreTest {

  private static final RoomAiKey OPENAI =
      new RoomAiKey("ABCDE", AiProvider.OPENAI, "model-a", "key-a", false);
  private static final RoomAiKey MISTRAL =
      new RoomAiKey("ABCDE", AiProvider.MISTRAL, "model-b", "key-b", true);
  private static final RoomAiKey OF_ANOTHER_ROOM =
      new RoomAiKey("FGHJK", AiProvider.OPENAI, "model-a", "key-c", true);

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final PostgresRoomAiKeyStore store = new PostgresRoomAiKeyStore(jdbc);

  @BeforeEach
  void saveRooms() {
    jdbc.sql("INSERT INTO rooms (code, saved) VALUES ('ABCDE', '{}'), ('FGHJK', '{}')").update();
    store.replaceKeysOfRoom("ABCDE", List.of(OPENAI, MISTRAL));
    store.replaceKeysOfRoom("FGHJK", List.of(OF_ANOTHER_ROOM));
  }

  @Test
  void savedKeysComeBackAndAreReplacedRoomByRoom() {
    assertThat(store.all()).containsExactlyInAnyOrder(OPENAI, MISTRAL, OF_ANOTHER_ROOM);

    store.replaceKeysOfRoom("ABCDE", List.of(OPENAI));

    assertThat(store.all()).containsExactlyInAnyOrder(OPENAI, OF_ANOTHER_ROOM);
  }

  @Test
  void theKeysOfADeletedRoomAreDeletedWithIt() {
    jdbc.sql("DELETE FROM rooms WHERE code = 'ABCDE'").update();

    assertThat(store.all()).containsExactly(OF_ANOTHER_ROOM);
  }
}
