package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.majority.MajorityCatalog;
import de.friendsduel.majority.MajorityPack;
import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.majority.MajorityQuestionRules;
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
class PostgresMajorityCatalog implements MajorityCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresMajorityCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<MajorityPack>> packsKept;
  private final Map<StoredQuestion, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresMajorityCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresMajorityCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresMajorityCatalog(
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
    return "majorityGame";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(MajorityQuestionRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<MajorityPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableQuestions() > 0).toList();
  }

  @Override
  public List<MajorityPack> allPacks() {
    return packsKept.value();
  }

  private List<MajorityPack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM majority_questions
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredQuestion(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredQuestion::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM majority_packs ORDER BY position")
        .query((row, number) ->
            new MajorityPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<MajorityQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markAsked(String questionId) {
    try {
      jdbc.sql(
              """
              INSERT INTO majority_usage (question_id, last_asked_at, times_asked)
              VALUES (?, ?, 1)
              ON CONFLICT (question_id) DO UPDATE SET
                last_asked_at = excluded.last_asked_at,
                times_asked = majority_usage.times_asked + 1
              """)
          .params(questionId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Majority question {} is not in the catalog, nothing to mark", questionId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<MajorityQuestion>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_asked_at
            FROM majority_questions LEFT JOIN majority_usage ON question_id = id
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
    return jdbc.sql("SELECT content::text AS content FROM majority_questions WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresMajorityCatalog::isValid)
        .isPresent();
  }

  private Optional<MajorityQuestion> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new MajorityQuestion(id, pack, read.question(), read.difficulty(), read.likelyAnswers()));
    } catch (DatabindException unreadable) {
      LOG.warn("Majority question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(MajorityQuestion question) {
    List<String> violations = MajorityQuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Majority question {} is left out because it breaks the rules: {}",
          question.id(),
          violations);
    }
    return violations.isEmpty();
  }

  private record StoredQuestion(String id, String pack, String contentHash) {}

  private record Content(String question, String difficulty, List<LikelyAnswer> likelyAnswers) {}
}
