package de.friendsduel.bots;

import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.BotThoughtArrived;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

/**
 * Asks an OpenAI-compatible endpoint, set up by the site admin, through Spring AI for the thoughts
 * of thinking bots. Every question goes out once; its reply is kept, so that a round type gets the
 * same reply each time it asks. The bot sees only what its question says: the round type puts into
 * it what the bot may know and no data of the players except their display names.
 */
@Component
class LanguageModelBotMind implements BotMind {

  private static final Logger LOG = LoggerFactory.getLogger(LanguageModelBotMind.class);
  private static final int KEPT_REPLIES = 2000;
  private static final Duration TIMEOUT = Duration.ofSeconds(15);

  /** Endpoints such as a local Ollama need no key, but the client wants one. */
  static final String NO_KEY = "no-key";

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
  private final Clock clock;
  private final int dailyRequests;
  private final ExecutorService asking = Executors.newVirtualThreadPerTaskExecutor();
  private @Nullable ChatModel chatModel;
  private @Nullable LanguageModel chatModelFor;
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
      Clock clock,
      @Value("${friendsduel.thinking-bots.daily-requests:1000}") int dailyRequests) {
    this.settings = settings;
    this.events = events;
    this.clock = clock;
    this.dailyRequests = dailyRequests;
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
    ChatModel chat = chatModelFor(model);
    Prompt prompt =
        new Prompt(
            List.of(
                new SystemMessage(HOUSE_RULES + "\n" + question.level().personality()),
                new UserMessage(
                    String.join("\n\n", question.game(), question.situation(), question.task()))));
    return CompletableFuture.supplyAsync(() -> replyIn(chat.call(prompt)), asking)
        .exceptionally(failure -> {
          LOG.warn("The language model for thinking bots did not answer: {}", failure.toString());
          return Optional.empty();
        })
        .thenApply(reply -> {
          reply.ifPresent(ignored -> events.publishEvent(new BotThoughtArrived()));
          return reply;
        });
  }

  /**
   * The chat model is built from the site settings when they change, not from properties at start,
   * so that the site admin can switch address, model and key while the server runs.
   */
  private synchronized ChatModel chatModelFor(LanguageModel model) {
    if (chatModel == null || !model.equals(chatModelFor)) {
      chatModel =
          OpenAiChatModel.builder()
              .options(
                  OpenAiChatOptions.builder()
                      .baseUrl(model.url())
                      .apiKey(model.apiKey().isEmpty() ? NO_KEY : model.apiKey())
                      .model(model.model())
                      .temperature(0.8)
                      .maxTokens(300)
                      .timeout(TIMEOUT)
                      .maxRetries(0)
                      .build())
              .build();
      chatModelFor = model;
    }
    return chatModel;
  }

  private static Optional<String> replyIn(ChatResponse response) {
    Generation result = response.getResult();
    String text = result == null ? null : result.getOutput().getText();
    return ThoughtCheck.checked(text == null ? "" : text);
  }
}
