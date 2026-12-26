package de.friendsduel.speech;

import de.friendsduel.bots.AiProvider;
import de.friendsduel.bots.RoomAiKey;
import de.friendsduel.bots.RoomAiKeys;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.speech.SpeechService.Protocol;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Chooses who understands the spoken answers of a room: the server set up for it, else a key the
 * room admin saved, else the language model of the site.
 */
@Component
public class SpeechServices {

  private static final String OWN_SERVER = "die Spracherkennung dieser Seite";

  private final Optional<SpeechService> ownServer;
  private final RoomAiKeys roomKeys;
  private final SiteSettings settings;

  public SpeechServices(
      RoomAiKeys roomKeys,
      SiteSettings settings,
      @Value("${friendsduel.speech.url:}") String url,
      @Value("${friendsduel.speech.model:whisper-1}") String model,
      @Value("${friendsduel.speech.api-key:}") String apiKey) {
    this.roomKeys = roomKeys;
    this.settings = settings;
    this.ownServer =
        LanguageModel.of(url, model, apiKey)
            .map(own ->
                new SpeechService(
                    OWN_SERVER, Protocol.TRANSCRIPTION, own.url(), own.model(), own.apiKey()));
  }

  public Optional<SpeechService> forRoom(String roomCode) {
    return ownServer.or(() -> withKeyOfRoom(roomCode)).or(this::withLanguageModelOfSite);
  }

  /** Whether the room pays for its recordings itself. */
  public boolean paidByRoom(String roomCode) {
    return ownServer.isEmpty() && withKeyOfRoom(roomCode).isPresent();
  }

  // The provider the bots use comes first, but one that understands no speech is passed over.
  private Optional<SpeechService> withKeyOfRoom(String roomCode) {
    return roomKeys.of(roomCode).stream()
        .sorted(
            Comparator.comparing(RoomAiKey::inUse).reversed().thenComparing(RoomAiKey::provider))
        .flatMap(key -> of(key.provider(), key.apiKey()).stream())
        .findFirst();
  }

  private Optional<SpeechService> withLanguageModelOfSite() {
    if (!settings.thinkingBotsEnabled()) {
      return Optional.empty();
    }
    return settings
        .languageModel()
        .flatMap(model ->
            Arrays.stream(AiProvider.values())
                .filter(provider -> provider.url().equals(model.url()))
                .findFirst()
                .flatMap(provider -> of(provider, model.apiKey())));
  }

  private Optional<SpeechService> of(AiProvider provider, String apiKey) {
    return switch (provider) {
      case OPENAI ->
          Optional.of(service(provider, Protocol.TRANSCRIPTION, "gpt-4o-mini-transcribe", apiKey));
      case MISTRAL ->
          Optional.of(service(provider, Protocol.TRANSCRIPTION, "voxtral-mini-latest", apiKey));
      case GOOGLE ->
          Optional.of(service(provider, Protocol.CHAT, "gemini-flash-lite-latest", apiKey));
      // Claude takes no recordings.
      case ANTHROPIC -> Optional.empty();
    };
  }

  private SpeechService service(
      AiProvider provider, Protocol protocol, String model, String apiKey) {
    String url = roomKeys.modelOf(provider, model, apiKey).url();
    return new SpeechService(provider.displayName(), protocol, url, model, apiKey);
  }
}
