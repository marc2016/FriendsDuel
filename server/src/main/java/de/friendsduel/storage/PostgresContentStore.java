package de.friendsduel.storage;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class PostgresContentStore implements ContentStore {

  private static final String SENT = "CAST(:content AS jsonb)";

  /** Where a game keeps its entries. */
  private enum Table {
    SURVEY_BOARD("surveyBoard", "categories", "questions", "category"),
    MAJORITY_GAME("majorityGame", "majority_packs", "majority_questions"),
    WHO_AM_I("whoAmI", "whoami_packs", "whoami_terms"),
    ESTIMATION_DUEL("estimationDuel", "estimation_packs", "estimation_questions"),
    UNDERCOVER("undercover", "undercover_packs", "undercover_pairs"),
    WORD_ROUND("wordRound", "word_packs", "word_categories") {
      @Override
      Map<String, String> columnsOfNewEntry() {
        return Map.of(
            "position",
            "(SELECT COALESCE(MAX(position), 0) + 1 FROM word_categories WHERE pack = :pack)");
      }
    },
    TABOO("taboo", "taboo_packs", "taboo_cards"),
    MUSIC_QUIZ("musicQuiz", "music_packs", "music_songs") {
      @Override
      String content() {
        return "content || jsonb_build_object('deezerTrackId', deezer_track_id)";
      }

      @Override
      Map<String, String> columns() {
        return Map.of(
            "content",
            SENT + " - 'deezerTrackId'",
            "deezer_track_id",
            "CAST(" + SENT + " ->> 'deezerTrackId' AS bigint)");
      }
    },
    PICTURE_ZOOM("pictureZoom", "picture_packs", "pictures"),
    BLUFF_GAME("bluffGame", "bluff_packs", "bluff_questions"),
    DRAWING_GUESS("drawingGuess", "drawing_packs", "drawing_terms") {
      @Override
      String content() {
        return "content || jsonb_build_object('difficulty', difficulty)";
      }

      @Override
      Map<String, String> columns() {
        return Map.of(
            "content", SENT + " - 'difficulty'", "difficulty", SENT + " ->> 'difficulty'");
      }
    },
    SAME_WAVELENGTH("sameWavelength", "wavelength_packs", "wavelength_scales"),
    PICTURE_WHISPERS("pictureWhispers", "whisper_packs", "whisper_sentences") {
      @Override
      String content() {
        return "jsonb_build_object('sentence', sentence)";
      }

      @Override
      Map<String, String> columns() {
        return Map.of("sentence", SENT + " ->> 'sentence'");
      }
    },
    TIMELINE("timeline", "timeline_packs", "timeline_cards"),
    MAP_PIN("mapPin", "map_place_packs", "map_places"),
    COUNTRY_OUTLINES("countryOutlines", "outline_packs", "outline_entries"),
    QUIZ_CAKE("quizCake", "quiz_topics", "quiz_questions", "topic");

    private static final Map<String, Table> BY_GAME =
        Arrays.stream(values()).collect(Collectors.toMap(table -> table.game, Function.identity()));

    private final String game;
    private final String packs;
    private final String entries;
    private final String pack;

    Table(String game, String packs, String entries) {
      this(game, packs, entries, "pack");
    }

    Table(String game, String packs, String entries, String pack) {
      this.game = game;
      this.packs = packs;
      this.entries = entries;
      this.pack = pack;
    }

    static Table of(String game) {
      Table table = BY_GAME.get(game);
      if (table == null) {
        throw new IllegalArgumentException("No catalog of " + game);
      }
      return table;
    }

    /** The whole content of an entry as one JSON object. */
    String content() {
      return "content";
    }

    /** The columns that hold the content, each with its value from the sent content. */
    Map<String, String> columns() {
      return Map.of("content", SENT);
    }

    Map<String, String> columnsOfNewEntry() {
      return Map.of();
    }

    String version() {
      return "md5(%s || (%s)::text)".formatted(pack, content());
    }

    String selection() {
      return """
      SELECT e.id, e.pack, e.enabled, e.content, e.version
      FROM (
        SELECT id, %s AS pack, enabled, (%s)::text AS content, %s AS version FROM %s
      ) e\
      """
          .formatted(pack, content(), version(), entries);
    }
  }

  private final JdbcClient jdbc;

  PostgresContentStore(JdbcClient jdbc) {
    this.jdbc = jdbc;
  }

  @Override
  public List<Pack> packs(String game) {
    return jdbc.sql("SELECT id, name FROM %s ORDER BY position".formatted(Table.of(game).packs))
        .query((row, number) -> new Pack(row.getString("id"), row.getString("name")))
        .list();
  }

  @Override
  public List<Entry> entries(String game) {
    Table table = Table.of(game);
    return jdbc.sql(
            "%s JOIN %s p ON p.id = e.pack ORDER BY p.position, e.id"
                .formatted(table.selection(), table.packs))
        .query(PostgresContentStore::entryOf)
        .list();
  }

  @Override
  public Optional<Entry> entry(String game, String id) {
    return jdbc.sql(Table.of(game).selection() + " WHERE e.id = :id")
        .param("id", id)
        .query(PostgresContentStore::entryOf)
        .optional();
  }

  private static Entry entryOf(ResultSet row, int number) throws SQLException {
    return new Entry(
        row.getString("id"),
        row.getString("pack"),
        row.getBoolean("enabled"),
        row.getString("content"),
        row.getString("version"));
  }

  @Override
  public void add(String game, String id, String pack, String content) {
    Table table = Table.of(game);
    Map<String, String> columns = new LinkedHashMap<>(table.columns());
    columns.putAll(table.columnsOfNewEntry());
    jdbc.sql(
            "INSERT INTO %s (id, %s, %s) VALUES (:id, :pack, %s)"
                .formatted(
                    table.entries,
                    table.pack,
                    String.join(", ", columns.keySet()),
                    String.join(", ", columns.values())))
        .param("id", id)
        .param("pack", pack)
        .param("content", content)
        .update();
  }

  @Override
  public boolean replace(String game, String id, String version, String pack, String content) {
    Table table = Table.of(game);
    String changes =
        table.columns().entrySet().stream()
            .map(column -> column.getKey() + " = " + column.getValue())
            .collect(Collectors.joining(", "));
    return jdbc.sql(
                "UPDATE %s SET %s = :pack, %s WHERE id = :id AND %s = :version"
                    .formatted(table.entries, table.pack, changes, table.version()))
            .param("id", id)
            .param("version", version)
            .param("pack", pack)
            .param("content", content)
            .update()
        > 0;
  }

  @Override
  public boolean switchEntry(String game, String id, boolean enabled) {
    return jdbc.sql(
                "UPDATE %s SET enabled = :enabled WHERE id = :id".formatted(Table.of(game).entries))
            .param("enabled", enabled)
            .param("id", id)
            .update()
        > 0;
  }
}
