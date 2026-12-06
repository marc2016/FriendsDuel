package de.friendsduel.stats;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public record EveningPlayer(Nickname nickname, Team team, @Nullable UUID account) {}
