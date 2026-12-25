package de.friendsduel.storage;

import de.friendsduel.bluff.BluffCatalog;
import de.friendsduel.bluff.BluffPack;
import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.bluff.BluffQuestionRules;
import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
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
class PostgresBluffCatalog implements BluffCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresBluffCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<BluffPack>> packsKept;
  private final Map<StoredQuestion, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresBluffCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresBluffCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresBluffCatalog(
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
    return "bluffGame";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(BluffQuestionRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<BluffPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableQuestions() > 0).toList();
  }

  @Override
  public List<BluffPack> allPacks() {
    return packsKept.value();
  }

  private List<BluffPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM bluff_questions
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredQuestion(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredQuestion::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM bluff_packs ORDER BY position")
        .query((row, number) ->
            new BluffPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<BluffQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markAsked(String questionId) {
    try {
      jdbc.sql(
              """
              INSERT INTO bluff_usage (question_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (question_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = bluff_usage.times_asked + 1
              """)
          .params(questionId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Bluff question {} is not in the catalog, nothing to mark", questionId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<BluffQuestion>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_asked_at
            FROM bluff_questions LEFT JOIN bluff_usage ON question_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastAskedAt =
              Optional.ofNullable(row.getObject("last_asked_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(question ->
                  new Candidate<>(question, question.id(), question.pack(), lastAskedAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a question's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredQuestion stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredQuestion stored) {
    return jdbc.sql("SELECT content::text AS content FROM bluff_questions WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresBluffCatalog::isValid)
        .isPresent();
  }

  private Optional<BluffQuestion> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new BluffQuestion(
              id,
              pack,
              read.question(),
              read.answer(),
              read.variants(),
              read.decoys(),
              read.source(),
              read.difficulty()));
    } catch (DatabindException unreadable) {
      LOG.warn("Bluff question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(BluffQuestion question) {
    List<String> violations = BluffQuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Bluff question {} is left out because it breaks the rules: {}",
          question.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record Content(
      String question,
      String answer,
      List<String> variants,
      List<String> decoys,
      String source,
      String difficulty) {}

  private record StoredQuestion(String id, String pack, String contentHash) {}
}
