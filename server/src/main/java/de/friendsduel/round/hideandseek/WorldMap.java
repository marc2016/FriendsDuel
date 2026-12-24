package de.friendsduel.round.hideandseek;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import org.jspecify.annotations.Nullable;
import tools.jackson.databind.json.JsonMapper;

/**
 * The fixed part of the world: its size, what always stands where, and the blocks nobody can walk
 * through. The web has a copy of the same file. What stands elsewhere in every half is a {@link
 * Thing}.
 */
record WorldMap(
    int width, int height, WorldPlace start, WorldEdge edge, List<Prop> props, List<Block> blocks) {

  static final WorldMap WORLD = load();

  /** A thing to look at. Its place is the middle of its lower edge. */
  record Prop(String kind, int x, int y, @Nullable String color) {}

  record Block(int x, int y, int width, int height) {
    boolean isWithin(int distance, double placeX, double placeY) {
      return placeX > x - distance
          && placeX < x + width + distance
          && placeY > y - distance
          && placeY < y + height + distance;
    }
  }

  /** The same world of which only the part inside the edge is open. */
  WorldMap openTo(WorldEdge open) {
    return new WorldMap(width, height, start, open, props, blocks);
  }

  private static WorldMap load() {
    try (InputStream file = WorldMap.class.getResourceAsStream("/world/world.json")) {
      return JsonMapper.builder().build().readValue(file, WorldMap.class);
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
