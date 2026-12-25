package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.wavelength.WavelengthCatalog;
import de.friendsduel.wavelength.WavelengthPack;
import de.friendsduel.wavelength.WavelengthScale;
import de.friendsduel.wavelength.WavelengthScaleRules;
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
class PostgresWavelengthCatalog implements WavelengthCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresWavelengthCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<WavelengthPack>> packsKept;
  private final Map<StoredScale, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresWavelengthCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresWavelengthCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresWavelengthCatalog(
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
    return "sameWavelength";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(WavelengthScaleRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<WavelengthPack> allPacks() {
    return packsKept.value();
  }

  private List<WavelengthPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM wavelength_scales
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredScale(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredScale::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM wavelength_packs ORDER BY position")
        .query((row, number) ->
            new WavelengthPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<WavelengthScale> pick(Optional<String> pack, int count) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, Set.of(), random);
  }

  @Override
  public void markDrawn(String scaleId) {
    try {
      jdbc.sql(
              """
              INSERT INTO wavelength_usage (scale_id, last_drawn_at, times_drawn)
              VALUES (?, ?, 1)
              ON CONFLICT (scale_id) DO UPDATE SET
                last_drawn_at = excluded.last_drawn_at,
                times_drawn = wavelength_usage.times_drawn + 1
              """)
          .params(scaleId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Scale {} is not in the catalog, nothing to mark", scaleId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<WavelengthScale>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_drawn_at
            FROM wavelength_scales LEFT JOIN wavelength_usage ON scale_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastDrawnAt =
              Optional.ofNullable(row.getObject("last_drawn_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(scale -> new Candidate<>(scale, scale.id(), scale.pack(), lastDrawnAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a scale's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredScale stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredScale stored) {
    return jdbc.sql("SELECT content::text AS content FROM wavelength_scales WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresWavelengthCatalog::isValid)
        .isPresent();
  }

  private Optional<WavelengthScale> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(new WavelengthScale(id, pack, read.left(), read.right(), read.hints()));
    } catch (DatabindException unreadable) {
      LOG.warn("Scale {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(WavelengthScale scale) {
    List<String> violations = WavelengthScaleRules.violationsOf(scale);
    if (!violations.isEmpty()) {
      LOG.warn("Scale {} is left out because it breaks the rules: {}", scale.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredScale(String id, String pack, String contentHash) {}

  private record Content(String left, String right, List<String> hints) {}
}
