package de.friendsduel.bots;

import de.friendsduel.siteadmin.LanguageModel;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * The keys of AI providers that room admins saved, room by room. They are kept apart from the room
 * itself, so that no view of a room can carry them.
 */
@Component
public class RoomAiKeys {

  private final RoomAiKeyStore store;
  private final String testUrl;
  private final Map<String, List<RoomAiKey>> keysByRoom = new ConcurrentHashMap<>();

  public RoomAiKeys(
      RoomAiKeyStore store, @Value("${friendsduel.ai-providers.test-url:}") String testUrl) {
    this.store = store;
    this.testUrl = testUrl;
    for (RoomAiKey key : store.all()) {
      keysByRoom.merge(
          key.roomCode(),
          List.of(key),
          (some, more) -> Stream.concat(some.stream(), more.stream()).toList());
    }
  }

  public List<RoomAiKey> of(String roomCode) {
    return keysByRoom.getOrDefault(roomCode, List.of());
  }

  public Optional<RoomAiKey> of(String roomCode, AiProvider provider) {
    return of(roomCode).stream().filter(key -> key.provider() == provider).findFirst();
  }

  /** The language model that the thinking bots of the room use, if its admin saved a key. */
  public Optional<LanguageModel> modelInUse(String roomCode) {
    return of(roomCode).stream()
        .filter(RoomAiKey::inUse)
        .findFirst()
        .map(key -> modelOf(key.provider(), key.model(), key.apiKey()));
  }

  public LanguageModel modelOf(AiProvider provider, String model, String apiKey) {
    return new LanguageModel(testUrl.isEmpty() ? provider.url() : testUrl, model, apiKey);
  }

  /** Saves the key of a provider; the bots of the room use it from now on. */
  public synchronized void save(String roomCode, AiProvider provider, String model, String apiKey) {
    List<RoomAiKey> changed = others(roomCode, provider);
    changed.add(new RoomAiKey(roomCode, provider, model, apiKey, true));
    replace(roomCode, changed);
  }

  /** Lets the bots of the room use another provider; false without a key for it. */
  public synchronized boolean use(String roomCode, AiProvider provider) {
    Optional<RoomAiKey> chosen = of(roomCode, provider);
    if (chosen.isEmpty()) {
      return false;
    }
    List<RoomAiKey> changed = others(roomCode, provider);
    changed.add(chosen.get().withInUse(true));
    replace(roomCode, changed);
    return true;
  }

  /** Removes the key of a provider; if the bots used it, they go on with another one saved. */
  public synchronized void remove(String roomCode, AiProvider provider) {
    boolean wasInUse = of(roomCode, provider).filter(RoomAiKey::inUse).isPresent();
    List<RoomAiKey> changed =
        new ArrayList<>(
            of(roomCode).stream()
                .filter(key -> key.provider() != provider)
                .sorted(Comparator.comparing(RoomAiKey::provider))
                .toList());
    if (wasInUse && !changed.isEmpty()) {
      changed.set(0, changed.getFirst().withInUse(true));
    }
    replace(roomCode, changed);
  }

  /** The room is deleted; the store has dropped its keys together with it. */
  public synchronized void forgetRoom(String roomCode) {
    keysByRoom.remove(roomCode);
  }

  private List<RoomAiKey> others(String roomCode, AiProvider provider) {
    return new ArrayList<>(
        of(roomCode).stream()
            .filter(key -> key.provider() != provider)
            .map(key -> key.withInUse(false))
            .toList());
  }

  private void replace(String roomCode, List<RoomAiKey> changed) {
    store.replaceKeysOfRoom(roomCode, changed);
    if (changed.isEmpty()) {
      keysByRoom.remove(roomCode);
    } else {
      keysByRoom.put(roomCode, List.copyOf(changed));
    }
  }
}
