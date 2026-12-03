package de.friendsduel.protocol;

import de.friendsduel.room.Avatar;

public record PlayerView(
    String nickname, boolean admin, boolean self, boolean connected, Avatar avatar) {}
