package de.friendsduel.speech;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import de.friendsduel.speech.SpeechService.Protocol;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class SpeechClientTest {

  private static final byte[] WAV = "RIFF....WAVE, not really".getBytes(StandardCharsets.UTF_8);

  private final AtomicReference<String> path = new AtomicReference<>();
  private final AtomicReference<String> body = new AtomicReference<>();
  private final AtomicReference<String> authorization = new AtomicReference<>();
  private final AtomicReference<String> length = new AtomicReference<>();
  private volatile int status = 200;
  private volatile String reply = "{}";
  private HttpServer server;

  @BeforeEach
  void startFakeService() throws IOException {
    server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    server.createContext(
        "/",
        exchange -> {
          path.set(exchange.getRequestURI().getPath());
          authorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
          length.set(exchange.getRequestHeaders().getFirst("Content-Length"));
          body.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
          byte[] answer = reply.getBytes(StandardCharsets.UTF_8);
          exchange.getResponseHeaders().add("Content-Type", "application/json");
          exchange.sendResponseHeaders(status, answer.length);
          exchange.getResponseBody().write(answer);
          exchange.close();
        });
    server.start();
  }

  @AfterEach
  void stopFakeService() {
    server.stop(0);
  }

  @Test
  void uploadsTheRecordingForTranscription() {
    reply = "{\"text\":\"Ähm, Kaffee kochen.\"}";

    var answer =
        new SpeechClient().answerIn(WAV, service(Protocol.TRANSCRIPTION, "whisper-1", "secret"));

    assertThat(answer).contains("Kaffee kochen");
    assertThat(path.get()).isEqualTo("/v1/audio/transcriptions");
    assertThat(authorization.get()).isEqualTo("Bearer secret");
    assertThat(length.get()).isNotNull();
    assertThat(body.get())
        .contains("name=\"file\"; filename=\"answer.wav\"")
        .contains("name=\"model\"")
        .contains("whisper-1")
        .contains("name=\"language\"")
        .contains("name=\"prompt\"");
  }

  @Test
  void leavesOutThePromptThatMistralDoesNotKnow() {
    reply = "{\"text\":\"Nebelhafen\"}";

    new SpeechClient()
        .answerIn(WAV, service(Protocol.TRANSCRIPTION, "voxtral-mini-latest", "secret"));

    assertThat(body.get()).doesNotContain("name=\"prompt\"");
  }

  @Test
  void sendsNoAuthorizationWithoutAKey() {
    new SpeechClient().answerIn(WAV, service(Protocol.TRANSCRIPTION, "whisper-1", ""));

    assertThat(authorization.get()).isNull();
  }

  @Test
  void sendsTheRecordingInAChatMessage() {
    reply = chatReply("Der lange Winter.");

    var answer = new SpeechClient().answerIn(WAV, service(Protocol.CHAT, "gemini", "secret"));

    assertThat(answer).contains("Der lange Winter");
    assertThat(path.get()).isEqualTo("/v1/chat/completions");
    JsonNode content = JsonMapper.builder().build().readTree(body.get()).at("/messages/0/content");
    assertThat(content.at("/1/input_audio/data").asString())
        .isEqualTo(Base64.getEncoder().encodeToString(WAV));
    assertThat(content.at("/1/input_audio/format").asString()).isEqualTo("wav");
  }

  @Test
  void anUnusableRecordingGivesAnEmptyAnswer() {
    reply = chatReply("NICHTS");

    assertThat(new SpeechClient().answerIn(WAV, service(Protocol.CHAT, "gemini", "secret")))
        .contains("");
  }

  @Test
  void aServiceThatFailsGivesNoAnswer() {
    status = 401;
    reply = "{\"error\":{\"message\":\"Incorrect API key provided: secret\"}}";

    assertThat(new SpeechClient().answerIn(WAV, service(Protocol.CHAT, "gemini", "secret")))
        .isEmpty();
  }

  private static String chatReply(String text) {
    return "{\"choices\":[{\"index\":0,\"message\":{\"role\":\"assistant\",\"content\":\"%s\"}}]}"
        .formatted(text);
  }

  private SpeechService service(Protocol protocol, String model, String key) {
    return new SpeechService(
        "Test", protocol, "http://127.0.0.1:" + server.getAddress().getPort() + "/v1", model, key);
  }
}
