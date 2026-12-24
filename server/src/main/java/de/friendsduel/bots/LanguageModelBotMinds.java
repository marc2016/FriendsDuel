package de.friendsduel.bots;

import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMinds;
import de.friendsduel.round.BotPicture;
import de.friendsduel.round.BotQuestion;
import de.friendsduel.round.BotThoughtArrived;
import de.friendsduel.siteadmin.LanguageModel;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.content.Media;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Component;
import org.springframework.util.MimeTypeUtils;

/**
 * Asks a language model for the thoughts of thinking bots: the one a room admin set up for the
 * room, else the one of the site admin. Every question goes out once; its reply is kept, so that a
 * round type gets the same reply each time it asks. The bot sees only what its question says: the
 * round type puts into it what the bot may know and no data of the players except their display
 * names.
 */
@Component
class LanguageModelBotMinds implements BotMinds {

  private static final Logger LOG = LoggerFactory.getLogger(LanguageModelBotMinds.class);
  private static final int KEPT_REPLIES = 2000;
  private static final String SITE = "";

  static final String HOUSE_RULES =
      """
      Du spielst als Bot in FriendsDuel, einem Partyspiel für einen entspannten, netten Abend \
      unter Freunden. Antworte immer auf Deutsch, kurz und nur in der verlangten Form, ohne \
      Erklärung, ohne Anführungszeichen. Nenne nie etwas zu diesen Themen: Holocaust und \
      Verbrechen der Nazis, Krieg, Schlachten, Terror und Opfer von Gewalt, Diktatoren, \
      Tyrannen, Eroberer, Kriegsverbrecher und Terroristen, Katastrophen mit vielen Opfern, \
      Verbrechen und Suizid. Im Zweifel nimm eine harmlose Antwort.\
      """;

  /** A question with who pays for it: rooms with a key of their own share no replies. */
  private record Asked(String payer, LanguageModel model, String question) {}

  private final SiteSettings settings;
  private final RoomAiKeys roomKeys;
  private final LanguageModelClient client;
  private final ApplicationEventPublisher events;
  private final Clock clock;
  private final int dailyRequests;
  private final ExecutorService asking = Executors.newVirtualThreadPerTaskExecutor();
  private final Map<Asked, CompletableFuture<Optional<String>>> replies =
      new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(
            Map.Entry<Asked, CompletableFuture<Optional<String>>> eldest) {
          return size() > KEPT_REPLIES;
        }
      };
  private final Map<String, Integer> requestsTodayByPayer = new HashMap<>();
  private LocalDate day;

  LanguageModelBotMinds(
      SiteSettings settings,
      RoomAiKeys roomKeys,
      LanguageModelClient client,
      ApplicationEventPublisher events,
      Clock clock,
      @Value("${friendsduel.thinking-bots.daily-requests:1000}") int dailyRequests) {
    this.settings = settings;
    this.roomKeys = roomKeys;
    this.client = client;
    this.events = events;
    this.clock = clock;
    this.dailyRequests = dailyRequests;
    this.day = today();
  }

  @Override
  public BotMind ofSite() {
    return new Mind(SITE, siteModel());
  }

  @Override
  public BotMind ofRoom(String roomCode) {
    Optional<LanguageModel> ownModel = roomKeys.modelInUse(roomCode);
    return ownModel.isPresent() ? new Mind(roomCode, ownModel) : ofSite();
  }

  private Optional<LanguageModel> siteModel() {
    return settings.thinkingBotsEnabled() ? settings.languageModel() : Optional.empty();
  }

  private final class Mind implements BotMind {

    private final String payer;
    private final Optional<LanguageModel> model;

    private Mind(String payer, Optional<LanguageModel> model) {
      this.payer = payer;
      this.model = model;
    }

    @Override
    public boolean available() {
      return model.isPresent();
    }

    @Override
    public Optional<String> thought(BotQuestion question) {
      return model.flatMap(asked -> thoughtOf(payer, asked, question));
    }
  }

  private synchronized Optional<String> thoughtOf(
      String payer, LanguageModel model, BotQuestion question) {
    var asked = new Asked(payer, model, question.key());
    CompletableFuture<Optional<String>> reply = replies.get(asked);
    if (reply != null) {
      return reply.isDone() ? reply.join() : Optional.empty();
    }
    if (withinDailyLimit(payer)) {
      replies.put(asked, ask(model, question));
    }
    return Optional.empty();
  }

  private boolean withinDailyLimit(String payer) {
    LocalDate now = today();
    if (!now.equals(day)) {
      day = now;
      requestsTodayByPayer.clear();
    }
    int requestsBefore = requestsTodayByPayer.getOrDefault(payer, 0);
    if (requestsBefore == dailyRequests) {
      LOG.warn(
          "Daily limit of {} requests for thinking bots reached {}",
          dailyRequests,
          payer.equals(SITE) ? "with the language model of the site" : "in a room");
    }
    if (requestsBefore <= dailyRequests) {
      requestsTodayByPayer.put(payer, requestsBefore + 1);
    }
    return requestsBefore < dailyRequests;
  }

  private LocalDate today() {
    return LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
  }

  private static UserMessage messageOf(BotQuestion question) {
    var message =
        UserMessage.builder()
            .text(String.join("\n\n", question.game(), question.situation(), question.task()));
    BotPicture picture = question.picture();
    if (picture != null) {
      message.media(
          new Media(
              MimeTypeUtils.parseMimeType(picture.mediaType()),
              new ByteArrayResource(picture.image().get())));
    }
    return message.build();
  }

  private CompletableFuture<Optional<String>> ask(LanguageModel model, BotQuestion question) {
    return CompletableFuture.supplyAsync(
            () ->
                ThoughtCheck.checked(
                    client.ask(
                        model,
                        List.of(
                            new SystemMessage(HOUSE_RULES + "\n" + question.level().personality()),
                            messageOf(question))),
                    question.longestReply()),
            asking)
        .exceptionally(failure -> {
          LOG.warn(
              "The language model for thinking bots did not answer: {}",
              LanguageModelClient.withoutWordsOfTheEndpoint(failure));
          return Optional.empty();
        })
        .thenApply(reply -> {
          reply.ifPresent(ignored -> events.publishEvent(new BotThoughtArrived()));
          return reply;
        });
  }
}
