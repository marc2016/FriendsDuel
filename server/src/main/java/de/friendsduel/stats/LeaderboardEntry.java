package de.friendsduel.stats;

import de.friendsduel.room.Nickname;

public record LeaderboardEntry(int place, Nickname nickname, int won, int played) {

  public Tally tally() {
    return new Tally(won, played);
  }
}
