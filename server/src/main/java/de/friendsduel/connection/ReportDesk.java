package de.friendsduel.connection;

import de.friendsduel.protocol.ReportBegun;
import de.friendsduel.protocol.ReportView;
import de.friendsduel.protocol.ReportedEntryView;
import de.friendsduel.protocol.ReportsView;
import de.friendsduel.protocol.SendReport;
import de.friendsduel.report.ProblemReport;
import de.friendsduel.report.ReportKind;
import de.friendsduel.report.ReportedMoment;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.siteadmin.SiteAdmin;
import de.friendsduel.storage.ProblemReportStore;
import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

/** Takes the reports of players and shows them to the site admin. */
@Component
class ReportDesk {

  private static final int MAX_TEXT_LENGTH = 300;
  private static final int MAX_DEVICE_LENGTH = 300;
  private static final int MOST_PER_ROOM = 20;
  private static final Duration PER_ROOM_WITHIN = Duration.ofHours(1);
  private static final Duration DONE_KEPT_FOR = Duration.ofDays(90);
  private static final int SHOWN_REPORTS = 200;

  private final ProblemReportStore store;
  private final RoomRegistry rooms;
  private final RoundTypes roundTypes;
  private final Clock clock;
  private final String version;
  // The game goes on while the player writes, so the moment is noted when the form is opened.
  private final Map<WebSocketSession, Begun> begun = new ConcurrentHashMap<>();

  private record Begun(Seat seat, ReportedMoment moment) {}

  ReportDesk(
      ProblemReportStore store,
      RoomRegistry rooms,
      RoundTypes roundTypes,
      Clock clock,
      @Value("${friendsduel.version:}") String version) {
    this.store = store;
    this.rooms = rooms;
    this.roundTypes = roundTypes;
    this.clock = clock;
    this.version = version.isBlank() ? "Entwicklung" : version;
  }

  ReportBegun begin(WebSocketSession session, Seat seat) {
    ReportedMoment moment = momentOf(seat);
    begun.put(session, new Begun(seat, moment));
    return new ReportBegun(!moment.entries().isEmpty());
  }

  void receive(WebSocketSession session, Seat seat, SendReport sent) {
    if (sent.kind() == null) {
      throw new RejectionException("Bitte wähle aus, worum es geht.");
    }
    String text = sent.text() == null ? "" : sent.text().strip();
    if (text.length() > MAX_TEXT_LENGTH) {
      throw new RejectionException(
          "Die Meldung darf höchstens %d Zeichen lang sein.".formatted(MAX_TEXT_LENGTH));
    }
    if (text.isEmpty() && sent.kind() != ReportKind.WRONG_CONTENT) {
      throw new RejectionException("Bitte beschreib kurz, was los ist.");
    }
    ReportedMoment moment =
        Optional.ofNullable(begun.get(session))
            .filter(noted -> noted.seat().equals(seat))
            .map(Begun::moment)
            .orElseGet(() -> momentOf(seat));
    if (sent.kind() == ReportKind.WRONG_CONTENT && moment.entries().isEmpty()) {
      throw new RejectionException("Gerade ist keine Frage im Spiel.");
    }
    if (store.countFrom(seat.roomCode(), clock.instant().minus(PER_ROOM_WITHIN)) >= MOST_PER_ROOM) {
      throw new RejectionException(
          "Aus diesem Raum kamen gerade schon viele Meldungen. Versuch es später noch einmal.");
    }
    deleteWhatIsLongDone();
    String device = sent.device() == null ? "" : sent.device().strip();
    store.add(
        new ProblemReport(
            clock.instant(),
            sent.kind(),
            seat.roomCode(),
            seat.nickname().value(),
            moment,
            text,
            device.substring(0, Math.min(device.length(), MAX_DEVICE_LENGTH)),
            version,
            null));
    begun.remove(session);
  }

  void forget(WebSocketSession session) {
    begun.remove(session);
  }

  void settle(long id, boolean done, SiteAdmin admin) {
    if (!store.settle(id, done ? new ProblemReport.Done(clock.instant(), admin.name()) : null)) {
      throw new RejectionException("Diese Meldung gibt es nicht mehr.");
    }
  }

  ReportsView view() {
    deleteWhatIsLongDone();
    List<ReportView> reports = store.newest(SHOWN_REPORTS).stream().map(this::viewOf).toList();
    return new ReportsView(store.open(), reports);
  }

  private void deleteWhatIsLongDone() {
    store.deleteDoneBefore(clock.instant().minus(DONE_KEPT_FOR));
  }

  private ReportedMoment momentOf(Seat seat) {
    return ReportedMoment.of(rooms.find(seat.roomCode()), seat.nickname());
  }

  private ReportView viewOf(ProblemReportStore.Stored stored) {
    ProblemReport report = stored.report();
    ReportedMoment moment = report.moment();
    // A site admin may be playing in this very round.
    boolean hidden =
        !moment.entries().isEmpty()
            && rooms.contains(report.roomCode())
            && moment.isStillPlayedIn(rooms.find(report.roomCode()));
    ProblemReport.Done done = report.done();
    return new ReportView(
        stored.id(),
        report.at().toEpochMilli(),
        report.kind(),
        report.roomCode(),
        report.nickname(),
        moment.game(),
        nameOf(moment.game()),
        hidden
            ? List.of()
            : moment.entries().stream()
                .map(entry -> new ReportedEntryView(entry.id(), entry.text()))
                .toList(),
        hidden,
        report.message(),
        report.device(),
        report.version(),
        done == null ? null : done.at().toEpochMilli(),
        done == null ? null : done.by());
  }

  private @Nullable String nameOf(@Nullable String game) {
    return roundTypes.available().stream()
        .filter(roundType -> roundType.id().equals(game))
        .map(RoundType::name)
        .findFirst()
        .orElse(game);
  }
}
