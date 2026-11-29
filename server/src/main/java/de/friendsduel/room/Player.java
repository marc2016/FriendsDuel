package de.friendsduel.room;

public record Player(String nickname, Team team, boolean admin) {

  public Player {
    if (team == null) {
      throw new RejectionException("Bitte wähle ein Team.");
    }
  }
}
