package de.friendsduel.storage;

import de.friendsduel.report.ProblemReport;
import de.friendsduel.report.ReportKind;
import de.friendsduel.report.ReportedMoment;
import de.friendsduel.round.CatalogEntry;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresProblemReportStore implements ProblemReportStore {

  private static final TypeReference<List<CatalogEntry>> ENTRIES = new TypeReference<>() {};

  private final JdbcClient jdbc;
  private final JsonMapper json;

  PostgresProblemReportStore(JdbcClient jdbc, JsonMapper json) {
    this.jdbc = jdbc;
    this.json = json;
  }

  @Override
  public void add(ProblemReport report) {
    ReportedMoment moment = report.moment();
    jdbc.sql(
            """
            INSERT INTO problem_reports (at, kind, room_code, nickname, evening, round_index, game,
              entries, message, device, version)
            VALUES (:at, :kind, :room, :nickname, :evening, :round, :game,
              CAST(:entries AS jsonb), :message, :device, :version)
            """)
        .param("at", Timestamp.from(report.at()))
        .param("kind", report.kind().name())
        .param("room", report.roomCode())
        .param("nickname", report.nickname())
        .param("evening", moment.evening())
        .param("round", moment.roundIndex())
        .param("game", moment.game())
        .param("entries", json.writeValueAsString(moment.entries()))
        .param("message", report.message())
        .param("device", report.device())
        .param("version", report.version())
        .update();
  }

  @Override
  public List<Stored> newest(int limitOfEach) {
    return jdbc.sql(
            """
            SELECT id, at, kind, room_code, nickname, evening, round_index, game, entries::text,
              message, device, version, done_at, done_by
            FROM (
              SELECT *, row_number()
                OVER (PARTITION BY done_at IS NULL ORDER BY at DESC, id DESC) AS place
              FROM problem_reports) AS numbered
            WHERE place <= ? ORDER BY done_at IS NOT NULL, at DESC, id DESC
            """)
        .param(limitOfEach)
        .query((row, number) -> new Stored(row.getLong("id"), reportIn(row)))
        .list();
  }

  private ProblemReport reportIn(ResultSet row) throws SQLException {
    Timestamp doneAt = row.getTimestamp("done_at");
    return new ProblemReport(
        row.getTimestamp("at").toInstant(),
        ReportKind.valueOf(row.getString("kind")),
        row.getString("room_code"),
        row.getString("nickname"),
        new ReportedMoment(
            row.getObject("evening", UUID.class),
            row.getObject("round_index", Integer.class),
            row.getString("game"),
            json.readValue(row.getString("entries"), ENTRIES)),
        row.getString("message"),
        row.getString("device"),
        row.getString("version"),
        doneAt == null
            ? null
            : new ProblemReport.Done(doneAt.toInstant(), row.getString("done_by")));
  }

  @Override
  public int open() {
    return jdbc.sql("SELECT count(*) FROM problem_reports WHERE done_at IS NULL")
        .query(Integer.class)
        .single();
  }

  @Override
  public int countFrom(String roomCode, Instant since) {
    return jdbc.sql("SELECT count(*) FROM problem_reports WHERE room_code = ? AND at > ?")
        .params(roomCode, Timestamp.from(since))
        .query(Integer.class)
        .single();
  }

  @Override
  public boolean settle(long id, ProblemReport.@Nullable Done done) {
    return jdbc.sql("UPDATE problem_reports SET done_at = :at, done_by = :by WHERE id = :id")
            .param("at", done == null ? null : Timestamp.from(done.at()))
            .param("by", done == null ? null : done.by())
            .param("id", id)
            .update()
        > 0;
  }

  @Override
  public void deleteDoneBefore(Instant moment) {
    jdbc.sql("DELETE FROM problem_reports WHERE done_at < ?")
        .param(Timestamp.from(moment))
        .update();
  }
}
