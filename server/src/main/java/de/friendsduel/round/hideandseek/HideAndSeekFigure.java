package de.friendsduel.round.hideandseek;

import org.jspecify.annotations.Nullable;

/**
 * A figure on the way to a device.
 *
 * @param step the last step counted, so that the player's device knows which are still open
 * @param costume only ever told to the team of the hider, or when the half is over
 * @param ducked a hider who stands still without a costume
 * @param dark a seeker whose torch is off
 */
public record HideAndSeekFigure(
    String nickname,
    boolean seeks,
    double x,
    double y,
    int lookX,
    int lookY,
    long step,
    @Nullable Costume costume,
    boolean ducked,
    boolean dark,
    boolean found) {}
