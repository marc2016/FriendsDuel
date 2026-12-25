package de.friendsduel.protocol;

import de.friendsduel.report.ReportKind;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A report as the site admin sees it.
 *
 * @param game the id of the round type
 * @param entriesHidden whether entries are left out because their round is still being played
 */
public record ReportView(
    long id,
    long at,
    ReportKind kind,
    String room,
    String nickname,
    @Nullable String game,
    @Nullable String gameName,
    List<ReportedEntryView> entries,
    boolean entriesHidden,
    String message,
    String device,
    String version,
    @Nullable Long doneAt,
    @Nullable String doneBy) {}
