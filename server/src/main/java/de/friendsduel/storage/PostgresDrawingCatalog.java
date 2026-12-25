package de.friendsduel.storage;

import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.drawing.DrawingCatalog;
import de.friendsduel.drawing.DrawingPack;
import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.drawing.DrawingTermRules;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Predicate;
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
class PostgresDrawingCatalog implements DrawingCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresDrawingCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<DrawingPack>> packsKept;
  private final Map<StoredTerm, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresDrawingCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresDrawingCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresDrawingCatalog(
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
    return "drawingGuess";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    String difficulty = json.readTree(content).path("difficulty").asString("");
    return readable(id, pack, difficulty, content)
        .map(DrawingTermRules::violationsOf)
        .orElse(UNREADABLE);
  }

  @Override
  public List<DrawingPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableTerms() > 0).toList();
  }

  @Override
  public List<DrawingPack> allPacks() {
    return packsKept.value();
  }

  private List<DrawingPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, difficulty, md5(content::text) AS content_hash
                FROM drawing_terms
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredTerm(
                    row.getString("id"),
                    row.getString("pack"),
                    row.getString("difficulty"),
                    row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredTerm::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM drawing_packs ORDER BY position")
        .query((row, number) ->
            new DrawingPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  // Fills up in steps: the wanted difficulty of the pack, the rest of the pack, the wanted
  // difficulty of the other packs, then all the rest; each step in the order of QuestionSelection.
  @Override
  public List<DrawingTerm> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded) {
    List<Candidate<DrawingTerm>> selectable = selectableCandidates();
    Predicate<DrawingTerm> inPack = term -> pack.map(term.pack()::equals).orElse(true);
    Predicate<DrawingTerm> ofDifficulty =
        term -> difficulty.map(term.difficulty()::equals).orElse(true);
    List<Predicate<DrawingTerm>> steps =
        List.of(inPack.and(ofDifficulty), inPack, ofDifficulty, term -> true);
    List<DrawingTerm> picked = new ArrayList<>();
    Set<String> taken = new HashSet<>(excluded);
    for (Predicate<DrawingTerm> step : steps) {
      if (picked.size() >= count) {
        break;
      }
      List<Candidate<DrawingTerm>> ofStep =
          selectable.stream().filter(candidate -> step.test(candidate.question())).toList();
      for (DrawingTerm term :
          QuestionSelection.pick(ofStep, Optional.empty(), count - picked.size(), taken, random)) {
        picked.add(term);
        taken.add(term.id());
      }
    }
    return picked;
  }

  @Override
  public void markDrawn(String termId) {
    try {
      jdbc.sql(
              """
              INSERT INTO drawing_usage (term_id, last_drawn_at, times_drawn)
              VALUES (?, ?, 1)
              ON CONFLICT (term_id) DO UPDATE SET
                last_drawn_at = excluded.last_drawn_at,
                times_drawn = drawing_usage.times_drawn + 1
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

  private List<Candidate<DrawingTerm>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, difficulty, content::text AS content, last_drawn_at
            FROM drawing_terms LEFT JOIN drawing_usage ON term_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastDrawnAt =
              Optional.ofNullable(row.getObject("last_drawn_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(
                  row.getString("id"),
                  row.getString("pack"),
                  row.getString("difficulty"),
                  row.getString("content"))
              .map(term -> new Candidate<>(term, term.id(), term.pack(), lastDrawnAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a term is read and checked only once for each
  // version of it rather than on every view.
  private boolean isSelectable(StoredTerm stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredTerm stored) {
    return jdbc.sql("SELECT content::text AS content FROM drawing_terms WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), stored.difficulty(), content))
        .filter(PostgresDrawingCatalog::isValid)
        .isPresent();
  }

  private Optional<DrawingTerm> readable(
      String id, String pack, String difficulty, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new DrawingTerm(id, pack, read.term(), difficulty, read.accepted(), read.nearMisses()));
    } catch (DatabindException unreadable) {
      LOG.warn("Drawing term {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(DrawingTerm term) {
    List<String> violations = DrawingTermRules.violationsOf(term);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Drawing term {} is left out because it breaks the rules: {}", term.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredTerm(String id, String pack, String difficulty, String contentHash) {}

  private record Content(
      String term,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> accepted,
      @JsonSetter(nulls = Nulls.AS_EMPTY) List<String> nearMisses) {

    private Content {
      accepted = accepted == null ? List.of() : List.copyOf(accepted);
      nearMisses = nearMisses == null ? List.of() : List.copyOf(nearMisses);
    }
  }
}
