package de.friendsduel.protocol;

import de.friendsduel.room.EveningOrder;

public record SetEveningOrder(EveningOrder order) implements ClientMessage {}
