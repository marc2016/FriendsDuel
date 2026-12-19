package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Nickname;
import java.util.ArrayList;
import java.util.List;

/**
 * One player's snake.
 *
 * @param cells the places of the snake, head first; empty while it waits
 * @param planned the direction changes still to come, at most two
 * @param inputs the direction changes received since the last step
 * @param home the number of its own start place
 * @param waiting the steps until it appears again after a crash, 0 while it is on the field
 */
record Snake(
    Nickname player,
    List<Integer> cells,
    Direction direction,
    List<Direction> planned,
    int inputs,
    int home,
    int waiting) {

  boolean onField() {
    return waiting == 0;
  }

  /** The length that counts: a waiting snake counts with the start length. */
  int length() {
    return onField() ? cells.size() : PixelSnakesRules.START_LENGTH;
  }

  /** A direction change from the phone; one without effect leaves the snake as it was. */
  Snake steered(Direction to) {
    int counted = inputs + 1;
    Direction last = planned.isEmpty() ? direction : planned.getLast();
    boolean effective =
        onField()
            && counted <= PixelSnakesRules.MOST_INPUTS_PER_STEP
            && planned.size() < PixelSnakesRules.MOST_PLANNED
            && to != last
            && to != last.opposite();
    if (!effective) {
      return new Snake(player, cells, direction, planned, counted, home, waiting);
    }
    List<Direction> more = new ArrayList<>(planned);
    more.add(to);
    return new Snake(player, cells, direction, List.copyOf(more), counted, home, waiting);
  }
}
