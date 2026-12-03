package de.friendsduel.round;

public enum RoundAction {
  BUZZ,
  ANSWER,
  SUGGEST,
  ACCEPT_ANSWER;

  public boolean roomAdminOnly() {
    return this == ACCEPT_ANSWER;
  }
}
