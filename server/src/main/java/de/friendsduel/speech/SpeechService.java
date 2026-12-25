package de.friendsduel.speech;

/**
 * An endpoint that turns a recording into text.
 *
 * @param name how the players are told where their recording goes
 * @param url the base address, for example {@code https://api.openai.com/v1}
 * @param apiKey the key sent as bearer token, empty for endpoints without one
 */
public record SpeechService(
    String name, Protocol protocol, String url, String model, String apiKey) {

  public enum Protocol {
    /** Takes the recording as a file at {@code <url>/audio/transcriptions}. */
    TRANSCRIPTION,
    /** Takes the recording as part of a chat message at {@code <url>/chat/completions}. */
    CHAT
  }

  /** Without the key, so that it never ends up in a log. */
  @Override
  public String toString() {
    return "SpeechService[name=%s, protocol=%s, url=%s, model=%s]"
        .formatted(name, protocol, url, model);
  }
}
