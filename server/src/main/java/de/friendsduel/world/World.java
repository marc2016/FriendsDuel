package de.friendsduel.world;

import de.friendsduel.world.WorldMessages.Move;
import de.friendsduel.world.WorldMessages.State;
import de.friendsduel.world.WorldMessages.WalkerView;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalInt;
import java.util.stream.IntStream;

/** Everyone who walks through the world at the moment. */
final class World {

  static final int MOST_WALKERS = 12;

  private static final class Guest {
    private Walker walker;
    private final StepAllowance allowance;
    private long step;
    private int lookX;
    private int lookY = Walker.FULL_SPEED;

    private Guest(Walker walker, Instant now) {
      this.walker = walker;
      this.allowance = new StepAllowance(now);
    }
  }

  private final WorldMap map;
  private final Map<Integer, Guest> guests = new LinkedHashMap<>();

  World(WorldMap map) {
    this.map = map;
  }

  /** The number of the new walker, or nothing when the world is full. */
  synchronized OptionalInt enter(Instant now) {
    OptionalInt free =
        IntStream.rangeClosed(1, MOST_WALKERS).filter(id -> !guests.containsKey(id)).findFirst();
    free.ifPresent(
        id -> guests.put(id, new Guest(new Walker(map.start().x(), map.start().y()), now)));
    return free;
  }

  synchronized void leave(int id) {
    guests.remove(id);
  }

  /**
   * Takes one step. A step that comes too fast is counted without moving, so that the device sees
   * where it really stands.
   */
  synchronized void move(int id, Move move, Instant now) {
    Guest guest = guests.get(id);
    if (guest == null || move.step() <= guest.step) {
      return;
    }
    guest.step = move.step();
    int x = Math.clamp(move.x(), -Walker.FULL_SPEED, Walker.FULL_SPEED);
    int y = Math.clamp(move.y(), -Walker.FULL_SPEED, Walker.FULL_SPEED);
    if ((x == 0 && y == 0) || !guest.allowance.take(now)) {
      return;
    }
    guest.walker = guest.walker.step(x, y, map);
    guest.lookX = x;
    guest.lookY = y;
  }

  /** Everyone's place together with the last step counted in it, taken at one moment. */
  synchronized Moment moment(Instant now) {
    List<WalkerView> walkers =
        guests.entrySet().stream().map(entry -> viewOf(entry.getKey(), entry.getValue())).toList();
    Map<Integer, Long> steps = new HashMap<>();
    guests.forEach((id, guest) -> steps.put(id, guest.step));
    return new Moment(now, walkers, steps);
  }

  private static WalkerView viewOf(int id, Guest guest) {
    return new WalkerView(id, guest.walker.x(), guest.walker.y(), guest.lookX, guest.lookY);
  }

  record Moment(Instant now, List<WalkerView> walkers, Map<Integer, Long> steps) {
    State stateFor(int id) {
      return new State(now.toEpochMilli(), steps.getOrDefault(id, 0L), walkers);
    }
  }
}
