package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class SpokenAnswerAcceptanceTest {

  private static final AtomicInteger RECORDINGS = new AtomicInteger();
  private static volatile int status = 200;
  private static HttpServer provider;

  private final HttpClient phone = HttpClient.newHttpClient();
  @LocalServerPort private int port;

  @DynamicPropertySource
  static void startFakeProvider(DynamicPropertyRegistry registry) throws IOException {
    provider = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    provider.createContext(
        "/chat/completions",
        exchange -> {
          String asked =
              new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
          boolean spoken = asked.contains("input_audio");
          if (spoken) {
            RECORDINGS.incrementAndGet();
          }
          byte[] reply =
              """
              {"id":"1","object":"chat.completion","created":1,"model":"m",
               "choices":[{"index":0,"finish_reason":"stop","logprobs":null,
                 "message":{"role":"assistant","content":"Äh, 2962.","refusal":null}}]}
              """
                  .getBytes(StandardCharsets.UTF_8);
          exchange.getResponseHeaders().add("Content-Type", "application/json");
          exchange.sendResponseHeaders(spoken ? status : 200, reply.length);
          exchange.getResponseBody().write(reply);
          exchange.close();
        });
    provider.start();
    registry.add(
        "friendsduel.ai-providers.test-url",
        () -> "http://127.0.0.1:" + provider.getAddress().getPort());
  }

  @AfterAll
  static void stopFakeProvider() {
    provider.stop(0);
  }

  @BeforeEach
  void theProviderWorks() {
    status = 200;
    RECORDINGS.set(0);
  }

  @Test
  void onlyARoomWithAKeyForSpeechOffersSpokenAnswers() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      assertThat(offer(anna.sessionKey()).statusCode()).isEqualTo(204);

      saveKey(anna, "GOOGLE");

      HttpResponse<String> offer = offer(anna.sessionKey());
      assertThat(offer.statusCode()).isEqualTo(200);
      assertThat(offer.body()).isEqualTo("{\"service\":\"Google (Gemini)\"}");
      assertThat(offer("nobody").statusCode()).isEqualTo(204);
    }
  }

  @Test
  void aPlayerWhoMayAnswerGetsTheRecordingAsText() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEstimating(anna, ben);

      HttpResponse<String> answer = speak(ben.sessionKey(), wav(1000));

      assertThat(answer.statusCode()).isEqualTo(200);
      assertThat(answer.body()).isEqualTo("{\"text\":\"2962\"}");
    }
  }

  @Test
  void nobodyElseCanUseTheKeyOfTheRoom() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");
      saveKey(anna, "GOOGLE");

      assertThat(speak(anna.sessionKey(), wav(1000)).statusCode()).isEqualTo(403);
      assertThat(speak("nobody", wav(1000)).statusCode()).isEqualTo(403);
      assertThat(RECORDINGS).hasValue(0);
    }
  }

  @Test
  void onlyShortRecordingsArePassedOn() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEstimating(anna, ben);

      assertThat(speak(ben.sessionKey(), wav(400_000)).statusCode()).isEqualTo(413);
      assertThat(speak(ben.sessionKey(), new byte[1000]).statusCode()).isEqualTo(400);
      assertThat(RECORDINGS).hasValue(0);
    }
  }

  @Test
  void aProviderThatFailsLeavesThePlayerToType() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      startEstimating(anna, ben);
      status = 500;

      assertThat(speak(ben.sessionKey(), wav(1000)).statusCode()).isEqualTo(503);
      ben.actInRound("ANSWER", "2962", null);
      ben.nextViewOfARound();
    }
  }

  private static void startEstimating(BrowserConnection anna, BrowserConnection ben)
      throws Exception {
    ben.joinRoom(anna.openRoom("Anna"), "Ben", "BLUE");
    saveKey(anna, "GOOGLE");
    anna.addPlaylistEntry("estimationDuel");
    anna.startEveningPastTheCard();
    ben.nextViewWhere(view ->
        view.get("phase").asString().equals("ROUND")
            && view.at("/match/round/allowedActions").toString().contains("ANSWER"));
  }

  private static void saveKey(BrowserConnection admin, String provider) throws Exception {
    admin.send(
        """
        {"type":"saveAiKey","provider":"%s","model":"m","apiKey":"fake-key"}
        """
            .formatted(provider));
    admin.nextMessageOfType("aiProvidersView");
  }

  private static byte[] wav(int length) {
    byte[] recording = Arrays.copyOf("RIFF....WAVE".getBytes(StandardCharsets.US_ASCII), length);
    return recording;
  }

  private HttpResponse<String> offer(String sessionKey) throws Exception {
    return phone.send(request(sessionKey).GET().build(), BodyHandlers.ofString());
  }

  private HttpResponse<String> speak(String sessionKey, byte[] recording) throws Exception {
    return phone.send(
        request(sessionKey)
            .header("Content-Type", "audio/wav")
            .POST(BodyPublishers.ofByteArray(recording))
            .build(),
        BodyHandlers.ofString());
  }

  private HttpRequest.Builder request(String sessionKey) {
    return HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/spoken-answers"))
        .header("X-Session-Key", sessionKey);
  }
}
