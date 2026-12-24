package de.friendsduel.connection;

import de.friendsduel.bots.AiProvider;
import de.friendsduel.bots.LanguageModelClient;
import de.friendsduel.bots.RoomAiKey;
import de.friendsduel.bots.RoomAiKeys;
import de.friendsduel.protocol.AiProviderView;
import de.friendsduel.protocol.AiProvidersView;
import de.friendsduel.protocol.SaveAiKey;
import de.friendsduel.room.RejectionException;
import de.friendsduel.round.RoundTypes;
import java.util.Arrays;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

/** What the room admin sees and changes of the AI keys of the room. */
@Component
class RoomAiKeySettings {

  // A key travels in a header: printable characters without spaces only.
  private static final Pattern KEY = Pattern.compile("[\\x21-\\x7E]{1,400}");
  private static final Pattern MODEL = Pattern.compile("[\\w.:/@-]{1,100}");

  private final RoomAiKeys keys;
  private final LanguageModelClient client;
  private final RoundTypes roundTypes;

  RoomAiKeySettings(RoomAiKeys keys, LanguageModelClient client, RoundTypes roundTypes) {
    this.keys = keys;
    this.client = client;
    this.roundTypes = roundTypes;
  }

  /** A key that its provider has accepted. */
  record CheckedKey(AiProvider provider, String model, String apiKey) {

    @Override
    public String toString() {
      return "CheckedKey[provider=%s, model=%s]".formatted(provider, model);
    }
  }

  AiProvidersView viewFor(String roomCode) {
    return new AiProvidersView(
        Arrays.stream(AiProvider.values()).map(provider -> viewOf(roomCode, provider)).toList(),
        roundTypes.thinkingBotsAvailable());
  }

  private AiProviderView viewOf(String roomCode, AiProvider provider) {
    Optional<RoomAiKey> saved = keys.of(roomCode, provider);
    return new AiProviderView(
        provider,
        provider.displayName(),
        saved.map(RoomAiKey::model).orElse(provider.suggestedModel()),
        saved.isPresent(),
        saved.filter(RoomAiKey::inUse).isPresent());
  }

  CheckedKey checked(String roomCode, SaveAiKey request) {
    AiProvider provider = request.provider();
    if (provider == null) {
      throw new RejectionException("Diesen Anbieter gibt es nicht.");
    }
    String entered = request.apiKey() == null ? "" : request.apiKey().strip();
    String model = request.model() == null ? "" : request.model().strip();
    String key =
        entered.isEmpty() ? keys.of(roomCode, provider).map(RoomAiKey::apiKey).orElse("") : entered;
    if (key.isEmpty()) {
      throw new RejectionException("Bitte einen API-Schlüssel eingeben.");
    }
    if (!KEY.matcher(key).matches()) {
      throw new RejectionException("So sieht kein API-Schlüssel aus.");
    }
    if (!MODEL.matcher(model).matches()) {
      throw new RejectionException("Bitte den Namen eines Modells eingeben.");
    }
    String name = provider.displayName();
    switch (client.check(keys.modelOf(provider, model, key))) {
      case ACCEPTED -> {
        return new CheckedKey(provider, model, key);
      }
      case KEY_REJECTED ->
          throw new RejectionException(name + " hat diesen Schlüssel nicht angenommen.");
      case KEY_OR_MODEL_REJECTED ->
          throw new RejectionException(
              name + " hat den Schlüssel oder das Modell „" + model + "“ nicht angenommen.");
      case QUOTA_USED_UP ->
          throw new RejectionException(
              "Bei " + name + " ist das Guthaben oder Limit dieses Schlüssels aufgebraucht.");
      default ->
          throw new RejectionException(
              name + " ist gerade nicht erreichbar. Der Schlüssel wurde nicht gespeichert.");
    }
  }

  void save(String roomCode, CheckedKey key) {
    keys.save(roomCode, key.provider(), key.model(), key.apiKey());
  }

  void use(String roomCode, AiProvider provider) {
    if (!keys.use(roomCode, provider)) {
      throw new RejectionException(
          "Für " + provider.displayName() + " ist kein Schlüssel gespeichert.");
    }
  }

  void remove(String roomCode, AiProvider provider) {
    keys.remove(roomCode, provider);
  }

  void forgetRoom(String roomCode) {
    keys.forgetRoom(roomCode);
  }
}
