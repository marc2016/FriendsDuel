package de.friendsduel.room;

public enum AvatarBuild {
  SLIM,
  MEDIUM,
  STURDY,
  ROUND,
  // Only bots have this build; no player can choose it.
  ROBOT;

  static AvatarBuild[] ofPlayers() {
    return new AvatarBuild[] {SLIM, MEDIUM, STURDY, ROUND};
  }
}
