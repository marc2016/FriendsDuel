package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.whisper.WhisperCatalog;
import de.friendsduel.whisper.WhisperPack;
import de.friendsduel.whisper.WhisperSentence;
import de.friendsduel.whisper.WhisperSentenceRules;
import java.time.Clock;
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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresWhisperCatalog implements WhisperCatalog, ContentRules {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final JdbcClient jdbc;
  private final Clock clock;
  private final RandomGenerator random;

  @Autowired
  PostgresWhisperCatalog(JdbcClient jdbc, Clock clock) {
    this(jdbc, clock, new Random());
  }

  PostgresWhisperCatalog(JdbcClient jdbc, Clock clock, RandomGenerator random) {
    this.jdbc = jdbc;
    this.clock = clock;
    this.random = random;
  }

  @Override
  public String game() {
    return "pictureWhispers";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    String sentence = JSON.readTree(content).path("sentence").asString("");
    return WhisperSentenceRules.violationsOf(new WhisperSentence(id, pack, sentence));
  }

  @Override
  public List<WhisperPack> packs() {
    return allPacks().stream().filter(pack -> pack.selectableSentences() > 0).toList();
  }

  @Override
  public List<WhisperPack> allPacks() {
    Map<String, Long> selectableByPack =
        selectable().stream()
            .collect(Collectors.groupingBy(Candidate::group, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM whisper_packs ORDER BY position")
        .query((row, number) ->
            new WhisperPack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<WhisperSentence> pick(Optional<String> pack, int count) {
    return QuestionSelection.pick(selectable(), pack, count, Set.of(), random);
  }

  @Override
  public void markOffered(String sentenceId) {
    jdbc.sql(
            """
            INSERT INTO whisper_usage (sentence_id, last_offered_at, times_offered)
            VALUES (?, ?, 1)
            ON CONFLICT (sentence_id) DO UPDATE SET
              last_offered_at = excluded.last_offered_at,
              times_offered = whisper_usage.times_offered + 1
            """)
        .params(sentenceId, clock.instant().atOffset(ZoneOffset.UTC))
        .update();
  }

  private List<Candidate<WhisperSentence>> selectable() {
    return jdbc
        .sql(
            """
            SELECT id, pack, sentence, last_offered_at
            FROM whisper_sentences LEFT JOIN whisper_usage ON sentence_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          var sentence =
              new WhisperSentence(
                  row.getString("id"), row.getString("pack"), row.getString("sentence"));
          Optional<Instant> lastOfferedAt =
              Optional.ofNullable(row.getObject("last_offered_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return new Candidate<>(sentence, sentence.id(), sentence.pack(), lastOfferedAt);
        })
        .list()
        .stream()
        .filter(candidate -> WhisperSentenceRules.violationsOf(candidate.question()).isEmpty())
        .toList();
  }
}
