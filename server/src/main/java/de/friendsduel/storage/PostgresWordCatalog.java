package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.words.WordCatalog;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordCategoryRules;
import de.friendsduel.words.WordPack;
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
class PostgresWordCatalog implements WordCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresWordCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<WordPack>> packsKept;
  private final Map<StoredCategory, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresWordCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresWordCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresWordCatalog(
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
    return "wordRound";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(WordCategoryRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<WordPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableCategories() > 0).toList();
  }

  @Override
  public List<WordPack> allPacks() {
    return packsKept.value();
  }

  private List<WordPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM word_categories
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredCategory(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredCategory::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM word_packs ORDER BY position")
        .query((row, number) ->
            new WordPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<WordCategory> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markPlayed(String categoryId) {
    try {
      jdbc.sql(
              """
              INSERT INTO word_category_usage (category_id, last_played_at, times_played)
              VALUES (?, ?, 1)
              ON CONFLICT (category_id) DO UPDATE SET
                last_played_at = excluded.last_played_at,
                times_played = word_category_usage.times_played + 1
              """)
          .params(categoryId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Word category {} is not in the catalog, nothing to mark", categoryId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<WordCategory>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_played_at
            FROM word_categories LEFT JOIN word_category_usage ON category_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastPlayedAt =
              Optional.ofNullable(row.getObject("last_played_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(category ->
                  new Candidate<>(category, category.id(), category.pack(), lastPlayedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a category's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredCategory stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredCategory stored) {
    return jdbc.sql("SELECT content::text AS content FROM word_categories WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresWordCatalog::isValid)
        .isPresent();
  }

  private Optional<WordCategory> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new WordCategory(id, pack, read.name(), read.description(), read.letters()));
    } catch (DatabindException unreadable) {
      LOG.warn("Word category {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(WordCategory category) {
    List<String> violations = WordCategoryRules.violationsOf(category);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Word category {} is left out because it breaks the rules: {}",
          category.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record StoredCategory(String id, String pack, String contentHash) {}

  private record Content(String name, String description, List<Letter> letters) {}
}
