package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.timeline.TimelineCard;
import de.friendsduel.timeline.TimelineCardRules;
import de.friendsduel.timeline.TimelineCatalog;
import de.friendsduel.timeline.TimelineDealer;
import de.friendsduel.timeline.TimelinePack;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresTimelineCatalog implements TimelineCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresTimelineCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final Map<StoredCard, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresTimelineCatalog(JdbcClient jdbc, JsonMapper json, Clock clock) {
    this(jdbc, json, clock, new Random());
  }

  PostgresTimelineCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
  }

  @Override
  public String game() {
    return "timeline";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(TimelineCardRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<TimelinePack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableCards() > 0).toList();
  }

  @Override
  public List<TimelinePack> allPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM timeline_cards
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredCard(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredCard::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM timeline_packs ORDER BY position")
        .query((row, number) ->
            new TimelinePack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<TimelineCard> deal(Optional<String> pack, int count) {
    List<TimelineCard> inOrder =
        QuestionSelection.pick(selectableCandidates(), pack, Integer.MAX_VALUE, Set.of(), random);
    Map<Boolean, List<TimelineCard>> isOfPack =
        inOrder.stream()
            .collect(
                Collectors.partitioningBy(card -> pack.filter(card.pack()::equals).isPresent()));
    return TimelineDealer.deal(isOfPack.get(true), isOfPack.get(false), count);
  }

  @Override
  public void markPlayed(String cardId) {
    try {
      jdbc.sql(
              """
              INSERT INTO timeline_usage (card_id, last_played_at, times_played)
              VALUES (?, ?, 1)
              ON CONFLICT (card_id) DO UPDATE SET
                last_played_at = excluded.last_played_at,
                times_played = timeline_usage.times_played + 1
              """)
          .params(cardId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Timeline card {} is not in the catalog, nothing to mark", cardId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<TimelineCard>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_played_at
            FROM timeline_cards LEFT JOIN timeline_usage ON card_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastPlayedAt =
              Optional.ofNullable(row.getObject("last_played_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(card -> new Candidate<>(card, card.id(), card.pack(), lastPlayedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a card's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredCard stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredCard stored) {
    return jdbc.sql("SELECT content::text AS content FROM timeline_cards WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresTimelineCatalog::isValid)
        .isPresent();
  }

  private Optional<TimelineCard> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new TimelineCard(
              id,
              pack,
              read.title(),
              read.event(),
              read.year(),
              read.about(),
              read.fact(),
              read.source(),
              read.icon()));
    } catch (DatabindException unreadable) {
      LOG.warn("Timeline card {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(TimelineCard card) {
    List<String> violations = TimelineCardRules.violationsOf(card);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Timeline card {} is left out because it breaks the rules: {}", card.id(), violations);
    }
    return violations.isEmpty();
  }

  private record Content(
      String title,
      String event,
      int year,
      boolean about,
      String fact,
      String source,
      String icon) {}

  private record StoredCard(String id, String pack, String contentHash) {}
}
