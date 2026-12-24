package de.friendsduel.bots;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import de.friendsduel.bots.LanguageModelClient.KeyCheck;
import de.friendsduel.room.BotLevel;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotPicture;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.BotThoughtArrived;
import de.friendsduel.siteadmin.InMemorySiteSettingsStore;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteSettings;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class LanguageModelBotMindsTest {

  private static final BotQuestion QUESTION =
      new BotQuestion(BotLevel.QUIZ_ACE, "Wer bin ich?", "Du bist dran.", "Stelle eine Frage.");

  private final List<Object> published = new CopyOnWriteArrayList<>();
  private final AtomicInteger requests = new AtomicInteger();
  private final AtomicReference<String> lastBody = new AtomicReference<>();
  private final AtomicReference<String> lastAuthorization = new AtomicReference<>();
  private final AtomicReference<String> answer = new AtomicReference<>("Bin ich ein Tier?");
  private final AtomicInteger status = new AtomicInteger(200);
  private HttpServer server;
  private SiteSettings settings;
  private RoomAiKeys roomKeys;

  @BeforeEach
  void startFakeModel() throws IOException {
    server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    server.createContext(
        "/v1/chat/completions",
        exchange -> {
          requests.incrementAndGet();
          lastBody.set(
              new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
          lastAuthorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
          byte[] reply =
              ("""
              {"id":"chatcmpl-1","object":"chat.completion","created":1,"model":"kleines-modell",
               "choices":[{"index":0,"finish_reason":"stop","logprobs":null,
                 "message":{"role":"assistant","content":"%s","refusal":null}}]}
              """
                      .formatted(answer.get()))
                  .getBytes(StandardCharsets.UTF_8);
          exchange.getResponseHeaders().add("Content-Type", "application/json");
          exchange.sendResponseHeaders(status.get(), reply.length);
          exchange.getResponseBody().write(reply);
          exchange.close();
        });
    server.start();
    settings = new SiteSettings(new InMemorySiteSettingsStore(), "", false, false, published::add);
  }

  @AfterEach
  void stopFakeModel() {
    server.stop(0);
  }

  private static void waitUntil(java.util.function.BooleanSupplier condition) {
    long end = System.nanoTime() + 5_000_000_000L;
    while (!condition.getAsBoolean()) {
      if (System.nanoTime() > end) {
        throw new AssertionError("waited in vain");
      }
      Thread.onSpinWait();
      try {
        Thread.sleep(10);
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new AssertionError(e);
      }
    }
  }

  private String url() {
    return "http://127.0.0.1:" + server.getAddress().getPort() + "/v1";
  }

  private BotMind mind(int dailyRequests) {
    return minds(dailyRequests).ofSite();
  }

  private LanguageModelBotMinds minds(int dailyRequests) {
    return new LanguageModelBotMinds(
        settings,
        roomKeys(),
        new LanguageModelClient(),
        published::add,
        Clock.fixed(Instant.parse("2026-12-19T12:00:00Z"), ZoneOffset.UTC),
        dailyRequests);
  }

  private RoomAiKeys roomKeys() {
    if (roomKeys == null) {
      roomKeys = new RoomAiKeys(new InMemoryRoomAiKeyStore(), url());
    }
    return roomKeys;
  }

  private void setUpModel(String key) {
    settings.saveLanguageModel(url(), "kleines-modell", key);
    settings.switchThinkingBots(true);
    published.clear();
  }

  @Test
  void withoutASetUpModelOrWithTheSwitchOffNoBotThinksAndNothingIsAsked() {
    BotMind mind = mind(10);
    assertThat(mind.available()).isFalse();
    assertThat(mind.thought(QUESTION)).isEmpty();

    settings.saveLanguageModel(url(), "kleines-modell", "");
    mind = mind(10);
    assertThat(mind.available()).isFalse();
    assertThat(mind.thought(QUESTION)).isEmpty();
    assertThat(requests).hasValue(0);
  }

  @Test
  void aQuestionGoesOutOnceAndItsReplyIsKeptAndAnnounced() {
    setUpModel("geheim");
    BotMind mind = mind(10);

    assertThat(mind.available()).isTrue();
    assertThat(mind.thought(QUESTION)).isEmpty();
    waitUntil(() -> published.contains(new BotThoughtArrived()));

    assertThat(mind.thought(QUESTION)).contains("Bin ich ein Tier?");
    assertThat(mind.thought(QUESTION)).contains("Bin ich ein Tier?");
    assertThat(requests).hasValue(1);
    assertThat(lastAuthorization.get()).isEqualTo("Bearer geheim");
    assertThat(lastBody.get())
        .containsPattern("\"model\"\\s*:\\s*\"kleines-modell\"")
        .contains("Stelle eine Frage.")
        .contains("Holocaust");
  }

  @Test
  void withoutAKeyAPlaceholderGoesOutForEndpointsThatNeedNone() {
    setUpModel("");
    BotMind mind = mind(10);

    mind.thought(QUESTION);
    waitUntil(() -> requests.get() == 1 && lastBody.get() != null);

    assertThat(lastAuthorization.get()).isEqualTo("Bearer " + LanguageModelClient.NO_KEY);
  }

  @Test
  void aFailedOrUnsuitableReplyIsDroppedAndNotAnnounced() throws InterruptedException {
    setUpModel("");
    status.set(500);
    BotMind mind = mind(10);
    mind.thought(QUESTION);
    waitUntil(() -> requests.get() == 1);

    status.set(200);
    answer.set("Bin ich ein Diktator?");
    BotQuestion other = new BotQuestion(BotLevel.JOKER, "Wer bin ich?", "Du bist dran.", "Frage!");
    mind.thought(other);
    waitUntil(() -> requests.get() == 2);
    Thread.sleep(200);

    assertThat(mind.thought(QUESTION)).isEmpty();
    assertThat(mind.thought(other)).isEmpty();
    assertThat(published).isEmpty();
  }

  @Test
  void beyondTheDailyLimitNoQuestionGoesOut() {
    setUpModel("");
    BotMind mind = mind(1);

    mind.thought(QUESTION);
    mind.thought(new BotQuestion(BotLevel.JOKER, "a", "b", "c"));
    mind.thought(new BotQuestion(BotLevel.BLUFFER, "a", "b", "c"));
    waitUntil(() -> requests.get() == 1);

    assertThat(requests).hasValue(1);
  }

  @Test
  void aRoomWithItsOwnKeyThinksWithItAndSharesNoReplyWithOtherRooms() {
    setUpModel("site-key");
    roomKeys().save("ABCDE", AiProvider.MISTRAL, "room-model", "room-key");
    LanguageModelBotMinds minds = minds(10);

    minds.ofRoom("ABCDE").thought(QUESTION);
    waitUntil(() -> published.size() == 1);
    assertThat(lastAuthorization.get()).isEqualTo("Bearer room-key");
    assertThat(lastBody.get()).contains("room-model").doesNotContain("temperature");
    assertThat(minds.ofRoom("FGHJK").thought(QUESTION)).isEmpty();
    waitUntil(() -> published.size() == 2);

    assertThat(lastAuthorization.get()).isEqualTo("Bearer site-key");
    assertThat(minds.ofRoom("ABCDE").thought(QUESTION)).contains("Bin ich ein Tier?");
    assertThat(requests).hasValue(2);
  }

  @Test
  void aRoomWithItsOwnKeyThinksEvenIfTheSiteHasNoModel() {
    roomKeys().save("ABCDE", AiProvider.OPENAI, "room-model", "room-key");
    LanguageModelBotMinds minds = minds(10);

    assertThat(minds.ofRoom("ABCDE").available()).isTrue();
    assertThat(minds.ofRoom("FGHJK").available()).isFalse();
    assertThat(minds.ofSite().available()).isFalse();
  }

  @Test
  void theDailyLimitCountsEachRoomWithItsOwnKeyByItself() {
    setUpModel("");
    roomKeys().save("ABCDE", AiProvider.OPENAI, "room-model", "room-key");
    LanguageModelBotMinds minds = minds(1);

    minds.ofSite().thought(QUESTION);
    waitUntil(() -> published.size() == 1);
    minds.ofRoom("ABCDE").thought(QUESTION);

    waitUntil(() -> published.size() == 2);
  }

  @Test
  void theCheckOfAKeyTellsWhyItFailed() {
    var client = new LanguageModelClient();
    LanguageModel model = roomKeys().modelOf(AiProvider.OPENAI, "room-model", "room-key");

    assertThat(client.check(model)).isEqualTo(KeyCheck.ACCEPTED);
    status.set(401);
    assertThat(client.check(model)).isEqualTo(KeyCheck.KEY_REJECTED);
    status.set(400);
    assertThat(client.check(model)).isEqualTo(KeyCheck.KEY_OR_MODEL_REJECTED);
    status.set(429);
    assertThat(client.check(model)).isEqualTo(KeyCheck.QUOTA_USED_UP);
    status.set(500);
    assertThat(client.check(model)).isEqualTo(KeyCheck.UNREACHABLE);
    server.stop(0);
    assertThat(client.check(model)).isEqualTo(KeyCheck.UNREACHABLE);
  }

  @Test
  void theNewerNameOfTheTokenLimitGoesOnlyToOpenAi() {
    assertThat(
            LanguageModelClient.optionsFor(new LanguageModel(AiProvider.OPENAI.url(), "m", "k"))
                .getMaxCompletionTokens())
        .isPositive();
    assertThat(
            LanguageModelClient.optionsFor(new LanguageModel(AiProvider.MISTRAL.url(), "m", "k"))
                .getMaxCompletionTokens())
        .isNull();
  }

  @Test
  void aPictureGoesAlongWithItsQuestionAndIsDrawnOnlyOnce() {
    setUpModel("");
    BotMind mind = mind(10);
    var drawn = new AtomicInteger();
    BotQuestion looking =
        QUESTION.showing(
            new BotPicture(
                "a cat",
                "image/png",
                () -> {
                  drawn.incrementAndGet();
                  return new byte[] {1, 2, 3};
                }));

    assertThat(mind.thought(looking)).isEmpty();
    waitUntil(() -> mind.thought(looking).isPresent());

    assertThat(drawn).hasValue(1);
    assertThat(lastBody.get()).contains("image_url", "data:image/png;base64,AQID");
    assertThat(mind.thought(QUESTION)).isEmpty();
  }

  @Test
  void aReplyMayBeAsLongAsItsQuestionAllows() {
    setUpModel("");
    BotMind mind = mind(10);
    answer.set("blau ".repeat(100));
    BotQuestion drawing = QUESTION.withLongestReply(600);

    mind.thought(drawing);
    waitUntil(() -> mind.thought(drawing).isPresent());
  }
}
