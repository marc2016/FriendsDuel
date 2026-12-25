package de.friendsduel.storage;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.whoami.WhoAmICatalog;
import de.friendsduel.whoami.WhoAmIPack;
import de.friendsduel.whoami.WhoAmITerm;
import de.friendsduel.whoami.WhoAmITermRules;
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
class PostgresWhoAmICatalog implements WhoAmICatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresWhoAmICatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<WhoAmIPack>> packsKept;
  private final Map<StoredTerm, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresWhoAmICatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresWhoAmICatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresWhoAmICatalog(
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
    return "whoAmI";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(WhoAmITermRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<WhoAmIPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableTerms() > 0).toList();
  }

  @Override
  public List<WhoAmIPack> allPacks() {
    return packsKept.value();
  }

  private List<WhoAmIPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM whoami_terms
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredTerm(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredTerm::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM whoami_packs ORDER BY position")
        .query((row, number) ->
            new WhoAmIPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<WhoAmITerm> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markPlayed(String termId) {
    try {
      jdbc.sql(
              """
              INSERT INTO whoami_usage (term_id, last_played_at, times_played)
              VALUES (?, ?, 1)
              ON CONFLICT (term_id) DO UPDATE SET
                last_played_at = excluded.last_played_at,
                times_played = whoami_usage.times_played + 1
              """)
          .params(termId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Term {} is not in the catalog, nothing to mark", termId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<WhoAmITerm>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_played_at
            FROM whoami_terms LEFT JOIN whoami_usage ON term_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastPlayedAt =
              Optional.ofNullable(row.getObject("last_played_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(term -> new Candidate<>(term, term.id(), term.pack(), lastPlayedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a term's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredTerm stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredTerm stored) {
    return jdbc.sql("SELECT content::text AS content FROM whoami_terms WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresWhoAmICatalog::isValid)
        .isPresent();
  }

  private Optional<WhoAmITerm> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new WhoAmITerm(
              id,
              pack,
              read.term(),
              read.category(),
              read.difficulty(),
              read.accepted(),
              read.traits()));
    } catch (DatabindException unreadable) {
      LOG.warn("Term {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(WhoAmITerm term) {
    List<String> violations = WhoAmITermRules.violationsOf(term);
    if (!violations.isEmpty()) {
      LOG.warn("Term {} is left out because it breaks the rules: {}", term.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredTerm(String id, String pack, String contentHash) {}

  private record Content(
      String term,
      String category,
      String difficulty,
      List<String> accepted,
      @JsonSetter(nulls = Nulls.AS_EMPTY) Map<String, Object> traits) {

    private Content {
      accepted = List.copyOf(accepted);
    }
  }
}
