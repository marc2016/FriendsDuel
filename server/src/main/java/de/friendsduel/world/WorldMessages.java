package de.friendsduel.world;

import java.util.List;

/**
 * What the prototype sends and receives, as JSON. The web has the same in web/src/world/link.ts.
 */
final class WorldMessages {

  private WorldMessages() {}

  /** One step of a device: its running number and the direction, both parts from -100 to 100. */
  record Move(long step, int x, int y) {}

  record Welcome(String type, int you, WorldMap world) {
    Welcome(int you, WorldMap world) {
      this("welcome", you, world);
    }
  }

  record Full(String type) {
    Full() {
      this("full");
    }
  }

  /**
   * Everyone's place at a moment. {@code step} is the last step of the receiver that is counted in.
   */
  record State(String type, long time, long step, List<WalkerView> walkers) {
    State(long time, long step, List<WalkerView> walkers) {
      this("state", time, step, walkers);
    }
  }

  /** {@code lookX} and {@code lookY} are the direction of the last step that had one. */
  record WalkerView(int id, double x, double y, int lookX, int lookY) {}
}
