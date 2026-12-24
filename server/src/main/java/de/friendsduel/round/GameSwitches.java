package de.friendsduel.round;

/** The games that the site admin has switched off for the whole server. */
@FunctionalInterface
public interface GameSwitches {

  GameSwitches ALL_ON = roundTypeId -> false;

  boolean isSwitchedOff(String roundTypeId);
}
