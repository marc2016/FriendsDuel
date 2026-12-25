package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.undercover.UndercoverPack;
import de.friendsduel.undercover.WordPair;
import de.friendsduel.undercover.WordPairCatalog;
import de.friendsduel.undercover.WordPairRules;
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
class PostgresWordPairCatalog implements WordPairCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresWordPairCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<UndercoverPack>> packsKept;

  @Autowired
  PostgresWordPairCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresWordPairCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresWordPairCatalog(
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
    return "undercover";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(WordPairRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<UndercoverPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectablePairs() > 0).toList();
  }

  @Override
  public List<UndercoverPack> allPacks() {
    return packsKept.value();
  }

  private List<UndercoverPack> readPacks() {
    Map<String, Long> selectableByPack =
        selectableCandidates().stream()
            .collect(Collectors.groupingBy(Candidate::group, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM undercover_packs ORDER BY position")
        .query((row, number) ->
            new UndercoverPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<WordPair> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markAsked(String pairId) {
    try {
      jdbc.sql(
              """
              INSERT INTO undercover_usage (pair_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (pair_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = undercover_usage.times_asked + 1
              """)
          .params(pairId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Undercover word pair {} is not in the catalog, nothing to mark", pairId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<WordPair>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_asked_at
            FROM undercover_pairs LEFT JOIN undercover_usage ON pair_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(pair -> new Candidate<>(pair, pair.id(), pair.pack(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  private Optional<WordPair> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new WordPair(id, pack, read.civilian(), read.undercover(), read.difficulty()));
    } catch (DatabindException unreadable) {
      LOG.warn("Undercover word pair {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(WordPair pair) {
    List<String> violations = WordPairRules.violationsOf(pair);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Undercover word pair {} is left out because it breaks the rules: {}",
          pair.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record Content(String civilian, String undercover, String difficulty) {}
}
