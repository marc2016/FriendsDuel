package de.friendsduel.protocol;

import de.friendsduel.report.ReportKind;
import org.jspecify.annotations.Nullable;

public record SendReport(ReportKind kind, @Nullable String text, @Nullable String device)
    implements ClientMessage {}
