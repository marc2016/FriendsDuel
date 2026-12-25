package de.friendsduel.report;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/**
 * A problem a player reported from a room.
 *
 * @param device the size of the screen and the browser, as the device names them
 */
public record ProblemReport(
    Instant at,
    ReportKind kind,
    String roomCode,
    String nickname,
    ReportedMoment moment,
    String message,
    String device,
    String version,
    @Nullable Done done) {

  public record Done(Instant at, String by) {}
}
