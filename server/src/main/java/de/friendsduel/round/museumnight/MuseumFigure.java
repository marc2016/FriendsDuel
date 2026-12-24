package de.friendsduel.round.museumnight;

/**
 * A figure on the way to a device.
 *
 * @param step the last step counted, so that the player's device knows which are still open
 * @param carries how many pictures a sneaker has
 * @param hanging how much of a picture is off the wall, in percent
 * @param lit how close a sneaker is to being caught, in percent
 * @param onCamera whether a camera sees the sneaker
 * @param out whether the sneaker was caught and has to wait
 */
public record MuseumFigure(
    String nickname,
    boolean guards,
    double x,
    double y,
    int lookX,
    int lookY,
    long step,
    int carries,
    int hanging,
    int lit,
    boolean onCamera,
    boolean out) {}
