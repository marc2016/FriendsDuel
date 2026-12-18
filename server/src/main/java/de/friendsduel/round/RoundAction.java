package de.friendsduel.round;

public enum RoundAction {
  BUZZ,
  ANSWER,
  SUGGEST,
  ACCEPT_ANSWER,
  DRAW;

  private static final int MAX_INPUT_LENGTH = 200;
  private static final int MAX_DRAWING_INPUT_LENGTH = 2_000;

  public boolean roomAdminOnly() {
    return this == ACCEPT_ANSWER;
  }

  // Only the guard of the platform; a round type sets its own, narrower limits in checkInput.
  public int maxInputLength() {
    return this == DRAW ? MAX_DRAWING_INPUT_LENGTH : MAX_INPUT_LENGTH;
  }
}
