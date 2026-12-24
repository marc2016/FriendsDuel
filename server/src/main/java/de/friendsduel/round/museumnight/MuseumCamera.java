package de.friendsduel.round.museumnight;

import org.jspecify.annotations.Nullable;

/**
 * A camera on the way to a device.
 *
 * @param number its place in the building, from 0
 * @param angle where it looks, in degrees clockwise from the right
 * @param by who turns it
 */
public record MuseumCamera(int number, double angle, @Nullable String by) {}
