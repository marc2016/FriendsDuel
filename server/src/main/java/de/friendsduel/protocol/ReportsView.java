package de.friendsduel.protocol;

import java.util.List;

/** The newest reports for the site admin, open ones first; {@code open} counts all open ones. */
public record ReportsView(int open, List<ReportView> reports) implements ServerMessage {}
