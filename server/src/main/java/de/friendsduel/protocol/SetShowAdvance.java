package de.friendsduel.protocol;

import de.friendsduel.room.ShowAdvance;

public record SetShowAdvance(ShowAdvance advance) implements ClientMessage {}
