package de.friendsduel.storage;

import de.friendsduel.catalog.QuestionSelection;
import de.friendsduel.catalog.QuestionSelection.Candidate;
import de.friendsduel.content.ContentRules;
import de.friendsduel.picture.PictureCatalog;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.PicturePack;
import de.friendsduel.picture.PictureRules;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresPictureCatalog implements PictureCatalog, ContentRules {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresPictureCatalog.class);
  private static final String FOREIGN_KEY_VIOLATION = "23503";

  private final JdbcClient jdbc;
  private final JsonMapper json;
  private final Clock clock;
  private final RandomGenerator random;
  private final KeptForAWhile<List<PicturePack>> packsKept;
  private final Map<StoredPicture, Boolean> selectableByVersion = new ConcurrentHashMap<>();

  @Autowired
  PostgresPictureCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, @Value(KeptForAWhile.TIME) Duration kept) {
    this(jdbc, json, clock, new Random(), kept);
  }

  PostgresPictureCatalog(JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random) {
    this(jdbc, json, clock, random, Duration.ZERO);
  }

  private PostgresPictureCatalog(
      JdbcClient jdbc, JsonMapper json, Clock clock, RandomGenerator random, Duration kept) {
    this.jdbc = jdbc;
    // Optional fields such as the author may be missing; required ones read as empty and then
    // fail the rules, so that a broken picture stays in the catalog but is never picked.
    this.json = json;
    this.clock = clock;
    this.random = random;
    this.packsKept = new KeptForAWhile<>(this::readPacks, kept);
  }

  @Override
  public String game() {
    return "pictureZoom";
  }

  @Override
  public List<String> violationsOf(String id, String pack, String content) {
    return readable(id, pack, content).map(PictureRules::violationsOf).orElse(UNREADABLE);
  }

  @Override
  public List<PicturePack> packs() {
    return allPacks().stream().filter(pack -> pack.selectablePictures() > 0).toList();
  }

  @Override
  public List<PicturePack> allPacks() {
    return packsKept.value();
  }

  private List<PicturePack> readPacks() {
    Map<String, Long> selectableByPack =
        jdbc
            .sql(
                """
                SELECT id, pack, md5(content::text) AS content_hash
                FROM pictures
                WHERE enabled
                """)
            .query((row, number) ->
                new StoredPicture(
                    row.getString("id"), row.getString("pack"), row.getString("content_hash")))
            .list()
            .stream()
            .filter(this::isSelectable)
            .collect(Collectors.groupingBy(StoredPicture::pack, Collectors.counting()));
    return jdbc.sql("SELECT id, name FROM picture_packs ORDER BY position")
        .query((row, number) ->
            new PicturePack(
                row.getString("id"),
                row.getString("name"),
                selectableByPack.getOrDefault(row.getString("id"), 0L).intValue()))
        .list();
  }

  @Override
  public List<PictureEntry> pick(Optional<String> pack, int count, Set<String> excluded) {
    return QuestionSelection.pick(selectableCandidates(), pack, count, excluded, random);
  }

  @Override
  public void markShown(String pictureId) {
    try {
      jdbc.sql(
              """
              INSERT INTO picture_usage (picture_id, last_shown_at, times_shown)
              VALUES (?, ?, 1)
              ON CONFLICT (picture_id) DO UPDATE SET
                last_shown_at = excluded.last_shown_at,
                times_shown = picture_usage.times_shown + 1
              """)
          .params(pictureId, clock.instant().atOffset(ZoneOffset.UTC))
          .update();
    } catch (DataIntegrityViolationException violation) {
      if (!isForeignKeyViolation(violation)) {
        throw violation;
      }
      LOG.debug("Picture {} is not in the catalog, nothing to mark", pictureId);
    }
  }

  private static boolean isForeignKeyViolation(DataIntegrityViolationException violation) {
    return violation.getMostSpecificCause() instanceof SQLException cause
        && FOREIGN_KEY_VIOLATION.equals(cause.getSQLState());
  }

  private List<Candidate<PictureEntry>> selectableCandidates() {
    return jdbc
        .sql(
            """
            SELECT id, pack, content::text AS content, last_shown_at
            FROM pictures LEFT JOIN picture_usage ON picture_id = id
            WHERE enabled
            """)
        .query((row, number) -> {
          Optional<Instant> lastShownAt =
              Optional.ofNullable(row.getObject("last_shown_at", OffsetDateTime.class))
                  .map(OffsetDateTime::toInstant);
          return readable(row.getString("id"), row.getString("pack"), row.getString("content"))
              .map(picture -> new Candidate<>(picture, picture.id(), picture.pack(), lastShownAt));
        })
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(candidate -> isValid(candidate.question()))
        .toList();
  }

  // Every room view asks for the packs, so a picture's content is read and checked only once
  // for each version of it rather than on every view.
  private boolean isSelectable(StoredPicture stored) {
    return selectableByVersion.computeIfAbsent(stored, this::readAndCheck);
  }

  private boolean readAndCheck(StoredPicture stored) {
    return jdbc.sql("SELECT content::text AS content FROM pictures WHERE id = ?")
        .param(stored.id())
        .query((row, number) -> row.getString("content"))
        .optional()
        .flatMap(content -> readable(stored.id(), stored.pack(), content))
        .filter(PostgresPictureCatalog::isValid)
        .isPresent();
  }

  private Optional<PictureEntry> readable(String id, String pack, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(
          new PictureEntry(
              id,
              pack,
              read.answer(),
              read.accepted(),
              read.tooGeneral(),
              read.confusions(),
              read.difficulty(),
              read.file(),
              read.author(),
              read.licence(),
              read.licenceUrl(),
              Optional.ofNullable(read.focusX()).orElse(PictureEntry.CENTRE),
              Optional.ofNullable(read.focusY()).orElse(PictureEntry.CENTRE)));
    } catch (DatabindException unreadable) {
      LOG.warn("Picture {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(PictureEntry picture) {
    List<String> violations = PictureRules.violationsOf(picture);
    if (!violations.isEmpty()) {
      LOG.warn("Picture {} is left out because it breaks the rules: {}", picture.id(), violations);
    }
    return violations.isEmpty();
  }

  private record StoredPicture(String id, String pack, String contentHash) {}

  private record Content(
      @Nullable String answer,
      @Nullable List<String> accepted,
      @Nullable List<String> tooGeneral,
      @Nullable List<String> confusions,
      @Nullable String difficulty,
      @Nullable String file,
      @Nullable String author,
      @Nullable String licence,
      @Nullable String licenceUrl,
      @Nullable Double focusX,
      @Nullable Double focusY) {

    private Content {
      answer = Objects.requireNonNullElse(answer, "");
      accepted = Objects.requireNonNullElse(accepted, List.of());
      tooGeneral = Objects.requireNonNullElse(tooGeneral, List.of());
      confusions = Objects.requireNonNullElse(confusions, List.of());
      difficulty = Objects.requireNonNullElse(difficulty, "");
      file = Objects.requireNonNullElse(file, "");
      licence = Objects.requireNonNullElse(licence, "");
    }
  }
}
