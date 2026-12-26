package de.friendsduel.speech;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.BufferingClientHttpRequestFactory;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Has a recording written down. It is told neither the question nor the expected answers: a hint
 * would turn a wrong answer that sounds similar into a right one.
 */
@Component
public class SpeechClient {

  private static final Logger LOG = LoggerFactory.getLogger(SpeechClient.class);
  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(3);
  private static final Duration READ_TIMEOUT = Duration.ofSeconds(8);

  private static final String CONTEXT =
      "Eine kurze Antwort in einem deutschen Quiz. Titel und Namen können englisch sein.";
  private static final String NOTHING = "NICHTS";
  private static final String TASK =
      """
      Schreibe wörtlich auf, was in dieser Aufnahme gesagt wird. %s Antworte nur mit dem \
      Gesagten, ohne Erklärung, und rate nichts dazu. Ist nichts zu verstehen, antworte mit %s.\
      """
          .formatted(CONTEXT, NOTHING);

  private record Transcript(@Nullable String text) {}

  private record ChatReply(@Nullable List<Choice> choices) {}

  private record Choice(@Nullable ChatMessage message) {}

  private record ChatMessage(@JsonProperty("content") @Nullable String content) {}

  private final RestClient rest;

  public SpeechClient() {
    var requests =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
    requests.setReadTimeout(READ_TIMEOUT);
    // Buffered, so that the length of the upload is told; not every endpoint takes one without.
    this.rest =
        RestClient.builder()
            .requestFactory(new BufferingClientHttpRequestFactory(requests))
            .build();
  }

  /**
   * The answer in a WAV recording: an empty text if nothing usable was said, nothing at all if the
   * service failed.
   */
  public Optional<String> answerIn(byte[] wav, SpeechService service) {
    try {
      String transcript =
          switch (service.protocol()) {
            case TRANSCRIPTION -> transcribed(wav, service);
            case CHAT -> askedInChat(wav, service);
          };
      return Optional.of(SpokenText.answerIn(transcript));
    } catch (RuntimeException failure) {
      // Without the words of the endpoint, because some repeat parts of the key in them.
      LOG.warn(
          "A spoken answer could not be written down: {}",
          failure instanceof RestClientResponseException answered
              ? "status " + answered.getStatusCode().value()
              : failure.getClass().getSimpleName());
      return Optional.empty();
    }
  }

  private String transcribed(byte[] wav, SpeechService service) {
    var form = new LinkedMultiValueMap<String, Object>();
    form.add(
        "file",
        new ByteArrayResource(wav) {
          @Override
          public String getFilename() {
            return "answer.wav";
          }
        });
    form.add("model", service.model());
    form.add("language", "de");
    if (takesPrompt(service)) {
      form.add("prompt", CONTEXT);
    }
    Transcript transcript =
        request(service, "/audio/transcriptions")
            .contentType(MediaType.MULTIPART_FORM_DATA)
            .body(form)
            .retrieve()
            .body(Transcript.class);
    return transcript == null || transcript.text() == null ? "" : transcript.text();
  }

  // Mistral has no such field; Whisper and the models of OpenAI do.
  private static boolean takesPrompt(SpeechService service) {
    return !service.model().startsWith("voxtral");
  }

  private String askedInChat(byte[] wav, SpeechService service) {
    var recording = Map.of("data", Base64.getEncoder().encodeToString(wav), "format", "wav");
    ChatReply reply =
        request(service, "/chat/completions")
            .contentType(MediaType.APPLICATION_JSON)
            .body(
                Map.of(
                    "model",
                    service.model(),
                    "messages",
                    List.of(
                        Map.of(
                            "role",
                            "user",
                            "content",
                            List.of(
                                Map.of("type", "text", "text", TASK),
                                Map.of("type", "input_audio", "input_audio", recording))))))
            .retrieve()
            .body(ChatReply.class);
    if (reply == null || reply.choices() == null || reply.choices().isEmpty()) {
      return "";
    }
    ChatMessage message = reply.choices().getFirst().message();
    String text = message == null || message.content() == null ? "" : message.content().strip();
    return text.replaceFirst("\\.$", "").equals(NOTHING) ? "" : text;
  }

  private RestClient.RequestBodySpec request(SpeechService service, String path) {
    RestClient.RequestBodySpec request = rest.post().uri(service.url() + path);
    return service.apiKey().isEmpty()
        ? request
        : request.headers(headers -> headers.setBearerAuth(service.apiKey()));
  }
}
