package de.friendsduel.speech;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.bots.AiProvider;
import de.friendsduel.bots.InMemoryRoomAiKeyStore;
import de.friendsduel.bots.RoomAiKeys;
import de.friendsduel.siteadmin.InMemorySiteSettingsStore;
import de.friendsduel.siteadmin.SiteSettings;
import de.friendsduel.speech.SpeechService.Protocol;
import org.junit.jupiter.api.Test;

class SpeechServicesTest {

  private static final String ROOM = "ABCD";

  private final RoomAiKeys keys = new RoomAiKeys(new InMemoryRoomAiKeyStore(), "");
  private final SiteSettings settings =
      new SiteSettings(new InMemorySiteSettingsStore(), "", false, false, event -> {});

  @Test
  void withoutAnyKeyNobodyUnderstandsSpeech() {
    assertThat(services("").forRoom(ROOM)).isEmpty();
  }

  @Test
  void theProviderOfTheBotsIsAskedFirst() {
    keys.save(ROOM, AiProvider.OPENAI, "gpt-6-luna", "openai-key");
    keys.save(ROOM, AiProvider.GOOGLE, "gemini-flash-latest", "google-key");

    assertThat(services("").forRoom(ROOM))
        .contains(
            new SpeechService(
                "Google (Gemini)",
                Protocol.CHAT,
                AiProvider.GOOGLE.url(),
                "gemini-flash-lite-latest",
                "google-key"));
    assertThat(services("").paidByRoom(ROOM)).isTrue();
    assertThat(services("").forRoom("WXYZ")).isEmpty();
  }

  @Test
  void aProviderWithoutSpeechIsPassedOver() {
    keys.save(ROOM, AiProvider.MISTRAL, "mistral-small-latest", "mistral-key");
    keys.save(ROOM, AiProvider.ANTHROPIC, "claude-haiku-5-5", "claude-key");

    assertThat(services("").forRoom(ROOM)).map(SpeechService::name).contains("Mistral");
  }

  @Test
  void onlyClaudeMeansNoSpeech() {
    keys.save(ROOM, AiProvider.ANTHROPIC, "claude-haiku-5-5", "claude-key");

    assertThat(services("").forRoom(ROOM)).isEmpty();
  }

  @Test
  void theLanguageModelOfTheSiteHelpsWhileItsBotsAreSwitchedOn() {
    settings.saveLanguageModel(AiProvider.OPENAI.url(), "gpt-6-luna", "site-key");
    settings.switchThinkingBots(true);

    assertThat(services("").forRoom(ROOM)).map(SpeechService::apiKey).contains("site-key");
    assertThat(services("").paidByRoom(ROOM)).isFalse();

    settings.switchThinkingBots(false);

    assertThat(services("").forRoom(ROOM)).isEmpty();
  }

  @Test
  void aLanguageModelAtAnUnknownAddressIsNotAskedForSpeech() {
    settings.saveLanguageModel("http://ollama:11434/v1", "llama", "");
    settings.switchThinkingBots(true);

    assertThat(services("").forRoom(ROOM)).isEmpty();
  }

  @Test
  void aServerSetUpForSpeechWinsOverEveryKey() {
    keys.save(ROOM, AiProvider.GOOGLE, "gemini-flash-latest", "google-key");

    SpeechServices services = services("http://whisper:8000/v1/");

    assertThat(services.forRoom(ROOM))
        .contains(
            new SpeechService(
                "die Spracherkennung dieser Seite",
                Protocol.TRANSCRIPTION,
                "http://whisper:8000/v1",
                "whisper-1",
                ""));
    assertThat(services.paidByRoom(ROOM)).isFalse();
  }

  @Test
  void theKeyIsNotPartOfItsDescription() {
    keys.save(ROOM, AiProvider.GOOGLE, "gemini-flash-latest", "google-key");

    assertThat(services("").forRoom(ROOM).orElseThrow().toString()).doesNotContain("google-key");
  }

  private SpeechServices services(String url) {
    return new SpeechServices(keys, settings, url, "whisper-1", "");
  }
}
