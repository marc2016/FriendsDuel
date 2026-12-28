package de.friendsduel.protocol;

import de.friendsduel.room.RatingSettings;

public record SetRatingSettings(RatingSettings ratings) implements ClientMessage {}
