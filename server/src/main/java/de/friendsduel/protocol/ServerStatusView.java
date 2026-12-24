package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/**
 * The state of the server for its admin.
 *
 * @param databaseBytes the size of the database, null while it cannot be reached
 * @param accounts the number of accounts, null while the database cannot be reached
 */
public record ServerStatusView(
    String version,
    long startedAt,
    @Nullable Long databaseBytes,
    int rooms,
    int connectedPlayers,
    @Nullable Integer accounts)
    implements ServerMessage {}
