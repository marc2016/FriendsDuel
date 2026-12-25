package de.friendsduel.stats;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public record UsageStatistics(
    Optional<LocalDate> countedSince, List<UsageDay> perDay, List<GameUsage> games) {}
