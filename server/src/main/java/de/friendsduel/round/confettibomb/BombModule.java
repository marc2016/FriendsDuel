package de.friendsduel.round.confettibomb;

import de.friendsduel.room.Nickname;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.IntStream;

/**
 * One module of the bomb.
 *
 * @param operator who stands at the bomb and sees the front
 * @param owners who has each entry of the manual; never the operator
 * @param faults the faults made here
 */
record BombModule(Puzzle puzzle, Nickname operator, List<Nickname> owners, int faults) {

  BombModule with(Puzzle next) {
    return new BombModule(next, operator, owners, faults);
  }

  BombModule withOneMoreFault() {
    return new BombModule(puzzle, operator, owners, faults + 1);
  }

  List<Integer> entriesOf(Nickname player) {
    return IntStream.range(0, owners.size())
        .filter(entry -> owners.get(entry).equals(player))
        .boxed()
        .toList();
  }

  /**
   * The same module for the players who are left. Entries without an owner go to those with the
   * fewest; everybody else keeps theirs.
   */
  BombModule staffedWith(Nickname nextOperator, Collection<Nickname> players) {
    List<Nickname> readers =
        players.stream().filter(player -> !player.equals(nextOperator)).toList();
    List<Nickname> nextOwners = new ArrayList<>(owners);
    List<Nickname> dealt = new ArrayList<>(owners.stream().filter(readers::contains).toList());
    for (int entry = 0; entry < nextOwners.size(); entry++) {
      if (!readers.contains(nextOwners.get(entry))) {
        Nickname reader =
            readers.stream()
                .min(Comparator.comparing(each -> Collections.frequency(dealt, each)))
                .orElseThrow();
        nextOwners.set(entry, reader);
        dealt.add(reader);
      }
    }
    return new BombModule(
        nextOperator.equals(operator) ? puzzle : puzzle.handedOver(),
        nextOperator,
        List.copyOf(nextOwners),
        faults);
  }
}
