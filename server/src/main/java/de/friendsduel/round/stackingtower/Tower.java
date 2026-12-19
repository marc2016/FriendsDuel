package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A team's tower.
 *
 * @param bricks the bricks on the base, bottom first
 * @param turn the index of the player at turn in the team's list, -1 when nobody is
 * @param swing the brick that swings now or waits to swing, empty when none comes
 * @param numbered the number of the last brick handed out
 */
record Tower(Team team, List<Brick> bricks, int turn, @Nullable PendingBrick swing, int numbered) {

  static Tower emptyFor(Team team) {
    return new Tower(team, List.of(), -1, null, 0);
  }

  int height() {
    return bricks.size();
  }

  long perfect() {
    return bricks.stream().filter(Brick::perfect).count();
  }

  Brick top() {
    return bricks.isEmpty() ? Brick.BASE : bricks.getLast();
  }

  Tower with(@Nullable Brick placed) {
    if (placed == null) {
      return this;
    }
    List<Brick> more = new ArrayList<>(bricks);
    more.add(placed);
    return new Tower(team, List.copyOf(more), turn, swing, numbered);
  }

  Tower turnTo(int index, @Nullable PendingBrick next) {
    return new Tower(team, bricks, index, next, next == null ? numbered : next.number());
  }
}
