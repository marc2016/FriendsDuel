package de.friendsduel.protocol;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * @param signedInAs the username of the super admin, null when signed in with the secret
 */
public record RoomOverview(List<RoomSummaryView> rooms, @Nullable String signedInAs)
    implements ServerMessage {}
