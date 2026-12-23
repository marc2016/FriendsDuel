package de.friendsduel.protocol;

import de.friendsduel.room.GameChoice;

public record SetGameChoice(GameChoice choice) implements ClientMessage {}
