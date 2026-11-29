package de.friendsduel.room;

public enum Team {
  RED("Rot"),
  BLUE("Blau");

  private final String displayName;

  Team(String displayName) {
    this.displayName = displayName;
  }

  public String displayName() {
    return displayName;
  }
}
