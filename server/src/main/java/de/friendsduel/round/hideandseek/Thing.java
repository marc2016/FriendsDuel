package de.friendsduel.round.hideandseek;

/**
 * A thing that stands in another place in every half, or a costume: nothing here says which of the
 * two it is. Its place is the middle of its lower edge.
 */
public record Thing(Costume kind, int x, int y) {}
