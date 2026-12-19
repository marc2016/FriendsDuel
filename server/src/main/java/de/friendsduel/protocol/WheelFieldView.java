package de.friendsduel.protocol;

import org.jspecify.annotations.Nullable;

/** A field of the wheel: an entry not played yet; its round type is missing while it is hidden. */
public record WheelFieldView(int position, int multiplier, @Nullable String roundType) {}
