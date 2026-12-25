package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.geography.OutlineCatalog;
import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineKind;
import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.geography.OutlinePack;
import de.friendsduel.geography.OutlineRules;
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
class PostgresOutlineCatalog implements OutlineCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresOutlineCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final OutlineMaps maps;
  private final RandomGenerator random;
  private final KeptForAWhile<List<OutlinePack>> packsKept;
  private final Map<StoredEntry, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresOutlineCatalog(
      JdbcClient jdbc,
      JsonMapper json,
      Clock clock,
      OutlineMaps maps,
      @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, maps, new Random(), kept);
  }

  PostgresOutlineCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, OutlineMaps maps, RandomGenerator random) {
    this(jdbc, json, clock, maps, random, Duration.ZERO);
  }

  private PostgresOutlineCatalog(
      JdbcClient jdbc,
      JsonMapper json,
      Clock clock,
      OutlineMaps maps,
      RandomGenerator random,
      Duration kept) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
    this.clock = clock;
    this.maps = maps;
    this.random = random;
    this.packsKept = new KeptForAWhile<>(this::readPacks, kept);
  }

  @Override
  public String game() {
    return "countryOutlines";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content)
        .map(entry -> OutlineRules.violationsOf(entry, maps))
        .orElse(UNREADABLE);
  }

  @Override
  public List<OutlinePack> allPacks() {
    return packsKept.value();
  }

  private List<OutlinePack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM outline_entries
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredEntry(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredEntry::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM outline_packs ORDER BY position")
        .query((row, number) ->
            new OutlinePack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<OutlineEntry> pick(Optional<String> pack, int count) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, Set.of(), random);
  }

  @Override
  public void markDrawn(String entryId) {
    try {
      jdbc.sql(
              """
              INSERT INTO outline_usage (entry_id, last_drawn_at, times_drawn)
              VALUES (?, ?, 1)
              ON CONFLICT (entry_id) DO UPDATE SET
                last_drawn_at = excluded.last_drawn_at,
                times_drawn = outline_usage.times_drawn + 1
              """)
          .params(entryId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Outline {} is not in the catalog, nothing to mark", entryId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<OutlineEntry>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_drawn_at
            FROM outline_entries LEFT JOIN outline_usage ON entry_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastDrawnAt =
              Optional.ofNullable(row.getObject("last_drawn_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(entry -> new Candidate<>(entry, entry.id(), entry.pack(), lastDrawnAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so an entry's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredEntry stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredEntry stored) {
    return jdbc.sql("SELECT content::text AS content FROM outline_entries WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(this::isValid)
        .isPresent();
  }

  private Optional<OutlineEntry> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new OutlineEntry(
              id,
              pack,
              read.kind(),
              read.name(),
              read.accepted(),
              read.confusions(),
              read.place(),
              read.fact()));
    } catch (DatabindException unreadable) {
      LOG.warn("Outline {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private boolean isValid(OutlineEntry entry) {
    List<String> violations = OutlineRules.violationsOf(entry, maps);
    if (!violations.isEmpty()) {
      LOG.warn("Outline {} is left out because it breaks the rules: {}", entry.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredEntry(String id, String pack, String contentHash) {}

  private record Content(
      OutlineKind kind,
      String name,
      List<String> accepted,
      List<String> confusions,
      String place,
      String fact) {}
}
