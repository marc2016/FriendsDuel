package de.friendsduel.protocol;

import java.util.List;

public record AccountOverview(List<AccountSummaryView> accounts) implements ServerMessage {}
