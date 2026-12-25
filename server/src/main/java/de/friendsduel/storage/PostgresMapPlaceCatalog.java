package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.places.MapPlace;
import de.friendsduel.places.MapPlaceCatalog;
import de.friendsduel.places.MapPlacePack;
import de.friendsduel.places.MapPlaceRules;
import de.friendsduel.places.MapPoint;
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
class PostgresMapPlaceCatalog implements MapPlaceCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresMapPlaceCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<MapPlacePack>> packsKept;
  private final Map<StoredPlace, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresMapPlaceCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresMapPlaceCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresMapPlaceCatalog(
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
    return "mapPin";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(MapPlaceRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<MapPlacePack> allPacks() {
    return packsKept.value();
  }

  private List<MapPlacePack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM map_places
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredPlace(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredPlace::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM map_place_packs ORDER BY position")
        .query((row, number) ->
            new MapPlacePack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<MapPlace> pick(Optional<String> pack, int count) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, Set.of(), random);
  }

  @Override
  public void markAsked(String placeId) {
    try {
      jdbc.sql(
              """
              INSERT INTO map_place_usage (place_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (place_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = map_place_usage.times_asked + 1
              """)
          .params(placeId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Place {} is not in the catalog, nothing to mark", placeId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<MapPlace>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_asked_at
            FROM map_places LEFT JOIN map_place_usage ON place_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(place -> new Candidate<>(place, place.id(), place.pack(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a place's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredPlace stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredPlace stored) {
    return jdbc.sql("SELECT content::text AS content FROM map_places WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresMapPlaceCatalog::isValid)
        .isPresent();
  }

  private Optional<MapPlace> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new MapPlace(
              id,
              pack,
              read.question(),
              read.answer(),
              read.region(),
              new MapPoint(read.latitude(), read.longitude()),
              read.source()));
    } catch (DatabindException unreadable) {
      LOG.warn("Place {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(MapPlace place) {
    List<String> violations = MapPlaceRules.violationsOf(place);
    if (!violations.isEmpty()) {
      LOG.warn("Place {} is left out because it breaks the rules: {}", place.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredPlace(String id, String pack, String contentHash) {}

  private record Content(
      String question,
      String answer,
      String region,
      double latitude,
      double longitude,
      String source) {}
}
