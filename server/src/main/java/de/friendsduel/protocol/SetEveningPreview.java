package de.friendsduel.protocol;

import de.friendsduel.room.EveningPreview;

public record SetEveningPreview(EveningPreview preview) implements ClientMessage {}
