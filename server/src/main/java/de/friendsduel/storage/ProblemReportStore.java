package de.friendsduel.storage;

import de.friendsduel.report.ProblemReport;
import java.time.Instant;
import java.util.List;
import org.jspecify.annotations.Nullable;

public interface ProblemReportStore {

  record Stored(long id, ProblemReport report) {}

  void add(ProblemReport report);

  /** Open reports first, then the ones that are done, each up to the limit, newest first. */
  List<Stored> newest(int limitOfEach);

  int open();

  int countFrom(String roomCode, Instant since);

  /** Marks a report as done or, without {@code done}, as open again; false if there is none. */
  boolean settle(long id, ProblemReport.@Nullable Done done);

  void deleteDoneBefore(Instant moment);
}
