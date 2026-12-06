package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record ProfileView(
    String username,
    String nickname,
    @Nullable Avatar avatar,
    int played,
    int won,
    @Nullable Integer winRate,
    List<PastEveningView> history)
    implements ServerMessage {}
