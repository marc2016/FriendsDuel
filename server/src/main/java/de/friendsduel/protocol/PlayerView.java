package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;
import de.friendsduel.room.BotLevel;
import org.jspecify.annotations.Nullable;

public record PlayerView(
    String nickname,
    boolean admin,
    boolean self,
    boolean connected,
    Avatar avatar,
    @Nullable BotLevel bot) {}
