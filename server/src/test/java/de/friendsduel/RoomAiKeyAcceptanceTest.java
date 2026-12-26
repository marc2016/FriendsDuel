package de.friendsduel;

import static de.friendsduel.BrowserConnection.skipViews;
import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class RoomAiKeyAcceptanceTest {

  private static final String KEY = "fake-key-of-anna";

  private static HttpServer provider;

  @LocalServerPort private int port;
  @Autowired private JdbcClient jdbc;

  @DynamicPropertySource
  static void startFakeProvider(DynamicPropertyRegistry registry) throws IOException {
    provider = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    provider.createContext(
        "/chat/completions",
        exchange -> {
          exchange.getRequestBody().readAllBytes();
          boolean known =
              ("Bearer " + KEY).equals(exchange.getRequestHeaders().getFirst("Authorization"));
          byte[] reply =
              (known
                      ? """
                      {"id":"1","object":"chat.completion","created":1,"model":"m",
                       "choices":[{"index":0,"finish_reason":"stop","logprobs":null,
                         "message":{"role":"assistant","content":"OK","refusal":null}}]}
                      """
                      : """
                      {"error":{"message":"Incorrect API key provided"}}
                      """)
                  .getBytes(StandardCharsets.UTF_8);
          exchange.getResponseHeaders().add("Content-Type", "application/json");
          exchange.sendResponseHeaders(known ? 200 : 401, reply.length);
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

  @Test
  void aSavedKeyBringsThinkingBotsToItsRoomAndIsToldToNobody() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port);
        var tv = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      ben.joinRoom(code, "Ben", "BLUE");
      tv.watchRoom(code);
      skipViews(2, anna);
      skipViews(1, ben);
      anna.addBot("QUIZ_ACE", null);
      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("Für KI-Bots fehlt in diesem Raum noch ein KI-Schlüssel.");

      anna.send(saveKey("MISTRAL", KEY));
      JsonNode providers = anna.nextMessage();

      assertThat(providers.get("type").asString()).isEqualTo("aiProvidersView");
      assertThat(inUse(providers)).containsExactly("MISTRAL");
      assertThat(thinkingBotsPlayWhoAmI(anna.nextView())).isTrue();
      assertThat(thinkingBotsPlayWhoAmI(ben.nextView())).isTrue();
      anna.addBot("QUIZ_ACE", null);
      assertThat(RoomViews.playerIn(anna.nextView(), "Byte").get("bot").asString())
          .isEqualTo("QUIZ_ACE");
      for (var device : List.of(anna, ben, tv)) {
        assertThat(String.join("", device.everythingReceived())).doesNotContain(KEY);
      }
      assertThat(String.join("", ben.everythingReceived())).doesNotContain("aiProvidersView");
      assertThat(
              jdbc.sql("SELECT saved::text FROM rooms WHERE code = ?")
                  .param(code)
                  .query(String.class)
                  .single())
          .doesNotContain(KEY);

      try (var cleo = BrowserConnection.open(port)) {
        assertThat(thinkingBotsPlayWhoAmI(cleo.openRoomSeeingView("Cleo"))).isFalse();
      }

      anna.send("{\"type\":\"removeAiKey\",\"provider\":\"MISTRAL\"}");
      assertThat(inUse(anna.nextMessage())).isEmpty();
      assertThat(thinkingBotsPlayWhoAmI(anna.nextView())).isFalse();
    }
  }

  @Test
  void aKeyTheProviderRefusesIsNotSaved() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      anna.openRoom("Anna");

      anna.send(saveKey("OPENAI", "wrong"));

      assertThat(anna.nextRejection().get("message").asString())
          .isEqualTo("OpenAI (ChatGPT) hat diesen Schlüssel nicht angenommen.");
      anna.send("{\"type\":\"showAiProviders\"}");
      assertThat(inUse(anna.nextMessage())).isEmpty();
    }
  }

  @Test
  void onlyTheRoomAdminSeesAndChangesTheProviders() throws Exception {
    try (var anna = BrowserConnection.open(port);
        var ben = BrowserConnection.open(port)) {
      ben.joinRoom(anna.openRoom("Anna"), "Ben", "BLUE");

      for (String message :
          List.of(
              "{\"type\":\"showAiProviders\"}",
              saveKey("OPENAI", KEY),
              "{\"type\":\"useAiProvider\",\"provider\":\"OPENAI\"}",
              "{\"type\":\"removeAiKey\",\"provider\":\"OPENAI\"}")) {
        ben.send(message);
        assertThat(ben.nextRejection().get("message").asString())
            .isEqualTo("Das darf nur der Raum-Admin.");
      }
    }
  }

  @Test
  void theKeysGoWhenTheRoomIsClosed() throws Exception {
    try (var anna = BrowserConnection.open(port)) {
      String code = anna.openRoom("Anna");
      anna.send(saveKey("GOOGLE", KEY));
      anna.nextMessage();
      assertThat(keysSavedFor(code)).isEqualTo(1);
      anna.nextView();

      anna.send("{\"type\":\"closeOwnRoom\"}");
      anna.nextMessage();

      assertThat(keysSavedFor(code)).isZero();
    }
  }

  private int keysSavedFor(String code) {
    return jdbc.sql("SELECT count(*) FROM room_ai_keys WHERE room_code = ?")
        .param(code)
        .query(Integer.class)
        .single();
  }

  private static String saveKey(String provider, String key) {
    return "{\"type\":\"saveAiKey\",\"provider\":\"%s\",\"model\":\"m\",\"apiKey\":\"%s\"}"
        .formatted(provider, key);
  }

  private static List<String> inUse(JsonNode view) {
    return view.get("providers")
        .valueStream()
        .filter(each -> each.get("inUse").asBoolean())
        .map(each -> each.get("provider").asString())
        .toList();
  }

  private static boolean thinkingBotsPlayWhoAmI(JsonNode view) {
    return view.get("roundTypes")
        .valueStream()
        .filter(each -> each.get("id").asString().equals("whoAmI"))
        .findFirst()
        .orElseThrow()
        .get("thinkingBotsCanPlay")
        .asBoolean();
  }
}
