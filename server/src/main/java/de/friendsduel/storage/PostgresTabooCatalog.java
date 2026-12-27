package de.friendsduel.storage;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import de.friendsduel.taboo.TabooCardRules;
import de.friendsduel.taboo.TabooCatalog;
import de.friendsduel.taboo.TabooPack;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresTabooCatalog implements TabooCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresTabooCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<TabooPack>> packsKept;
  private final Map<StoredCard, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresTabooCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresTabooCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresTabooCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random, Duration kept) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.random = random;
    this.packsKept = new KeptForAWhile<>(this::readPacks, kept);
  }

  @Override
  public String game() {
    return "taboo";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(TabooCardRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<TabooPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableCards() > 0).toList();
  }

  @Override
  public List<TabooPack> allPacks() {
    return packsKept.value();
  }

  private List<TabooPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM taboo_cards
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredCard(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredCard::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM taboo_packs ORDER BY position")
        .query((row, number) ->
            new TabooPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<TabooCard> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markDrawn(String cardId) {
    try {
      jdbc.sql(
              """
              INSERT INTO taboo_usage (card_id, last_drawn_at, times_drawn)
              VALUES (?, ?, 1)
              ON CONFLICT (card_id) DO UPDATE SET
                last_drawn_at = excluded.last_drawn_at,
                times_drawn = taboo_usage.times_drawn + 1
              """)
          .params(cardId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Card {} is not in the catalog, nothing to mark", cardId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<TabooCard>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_drawn_at
            FROM taboo_cards LEFT JOIN taboo_usage ON card_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastDrawnAt =
              Optional.ofNullable(row.getObject("last_drawn_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(term -> new Candidate<>(term, term.id(), term.pack(), lastDrawnAt));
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
    return jdbc.sql("SELECT content::text AS content FROM taboo_cards WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresTabooCatalog::isValid)
        .isPresent();
  }

  private Optional<TabooCard> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new TabooCard(
              id,
              pack,
              read.term(),
              read.variants(),
              read.forbidden(),
              read.termParts(),
              read.difficulty()));
    } catch (DatabindException unreadable) {
      LOG.warn("Card {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(TabooCard term) {
    List<String> violations = TabooCardRules.violationsOf(term);
    if (!violations.isEmpty()) {
      LOG.warn("Card {} is left out because it breaks the rules: {}", term.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredCard(String id, String pack, String contentHash) {}

  private record Content(
      String term,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> variants,
      List<ForbiddenWord> forbidden,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> termParts,
      String difficulty) {}
}
