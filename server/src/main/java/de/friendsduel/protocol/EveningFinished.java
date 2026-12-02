package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

public record EveningFinished(@Nullable Team winner) implements ServerMessage {}
