package de.friendsduel.protocol;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * How the server was used in the last days.
 *
 * @param countedSince the day of the first room ever counted, as in 2026-12-25; null without one
 * @param perDay every day of the period, the oldest first
 * @param games the games that were started, the most frequent first
 * @param unplayedGames the names of the games on offer that nobody started
 */
public record UsageStatisticsView(
    int days,
    @Nullable String countedSince,
    List<UsageDayView> perDay,
    List<GameUsageView> games,
    List<String> unplayedGames)
    implements ServerMessage {}
