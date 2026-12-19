package de.friendsduel.bots;

import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.BotThoughtArrived;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteSettings;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Asks an OpenAI-compatible endpoint, set up by the site admin, for the thoughts of thinking bots.
 * Every question goes out once; its reply is kept, so that a round type gets the same reply each
 * time it asks. The bot sees only what its question says: the round type puts into it what the bot
 * may know and no data of the players except their display names.
 */
@Component
class LanguageModelBotMind implements BotMind {

  private static final Logger LOG = LoggerFactory.getLogger(LanguageModelBotMind.class);
  private static final int KEPT_REPLIES = 2000;
  private static final Duration TIMEOUT = Duration.ofSeconds(15);

  static final String HOUSE_RULES =
      """
      Du spielst als Bot in FriendsDuel, einem Partyspiel für einen entspannten, netten Abend \
      unter Freunden. Antworte immer auf Deutsch, kurz und nur in der verlangten Form, ohne \
      Erklärung, ohne Anführungszeichen. Nenne nie etwas zu diesen Themen: Holocaust und \
      Verbrechen der Nazis, Krieg, Schlachten, Terror und Opfer von Gewalt, Diktatoren, \
      Tyrannen, Eroberer, Kriegsverbrecher und Terroristen, Katastrophen mit vielen Opfern, \
      Verbrechen und Suizid. Im Zweifel nimm eine harmlose Antwort.\
      """;

  private final SiteSettings settings;
  private final ApplicationEventPublisher events;
  private final JsonMapper json;
  private final Clock clock;
  private final int dailyRequests;
  private final HttpClient http;
  private final Map<String, CompletableFuture<Optional<String>>> replies =
      new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(
            Map.Entry<String, CompletableFuture<Optional<String>>> eldest) {
          return size() > KEPT_REPLIES;
        }
      };
  private LocalDate day;
  private int requestsToday;

  LanguageModelBotMind(
      SiteSettings settings,
      ApplicationEventPublisher events,
      JsonMapper json,
      Clock clock,
      @Value("${friendsduel.thinking-bots.daily-requests:1000}") int dailyRequests) {
    this.settings = settings;
    this.events = events;
    this.json = json;
    this.clock = clock;
    this.dailyRequests = dailyRequests;
    this.http = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();
    this.day = today();
  }

  @Override
  public boolean available() {
    return settings.thinkingBotsEnabled() && settings.languageModel().isPresent();
  }

  @Override
  public synchronized Optional<String> thought(BotQuestion question) {
    CompletableFuture<Optional<String>> reply = replies.get(question.key());
    if (reply != null) {
      return reply.isDone() ? reply.join() : Optional.empty();
    }
    Optional<LanguageModel> model = settings.languageModel();
    if (!available() || model.isEmpty() || !withinDailyLimit()) {
      return Optional.empty();
    }
    replies.put(question.key(), ask(model.get(), question));
    return Optional.empty();
  }

  private boolean withinDailyLimit() {
    LocalDate now = today();
    if (!now.equals(day)) {
      day = now;
      requestsToday = 0;
    }
    if (requestsToday >= dailyRequests) {
      if (requestsToday == dailyRequests) {
        LOG.warn("Daily limit of {} requests for thinking bots reached", dailyRequests);
        requestsToday++;
      }
      return false;
    }
    requestsToday++;
    return true;
  }

  private LocalDate today() {
    return LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
  }

  private CompletableFuture<Optional<String>> ask(LanguageModel model, BotQuestion question) {
    HttpRequest.Builder request =
        HttpRequest.newBuilder(model.completions())
            .timeout(TIMEOUT)
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body(model, question)));
    if (!model.apiKey().isEmpty()) {
      request.header("Authorization", "Bearer " + model.apiKey());
    }
    return http.sendAsync(request.build(), HttpResponse.BodyHandlers.ofString())
        .thenApply(this::replyIn)
        .exceptionally(failure -> {
          LOG.warn("The language model for thinking bots did not answer: {}", failure.toString());
          return Optional.empty();
        })
        .thenApply(reply -> {
          reply.ifPresent(ignored -> events.publishEvent(new BotThoughtArrived()));
          return reply;
        });
  }

  private String body(LanguageModel model, BotQuestion question) {
    String system = HOUSE_RULES + "\n" + question.level().personality();
    String user = String.join("\n\n", question.game(), question.situation(), question.task());
    return json.writeValueAsString(
        Map.of(
            "model",
            model.model(),
            "temperature",
            0.8,
            "max_tokens",
            300,
            "messages",
            List.of(
                Map.of("role", "system", "content", system),
                Map.of("role", "user", "content", user))));
  }

  private Optional<String> replyIn(HttpResponse<String> response) {
    if (response.statusCode() / 100 != 2) {
      LOG.warn("The language model for thinking bots answered with HTTP {}", response.statusCode());
      return Optional.empty();
    }
    JsonNode content = json.readTree(response.body()).path("choices").path(0).path("message");
    return ThoughtCheck.checked(content.path("content").asString(""));
  }
}
