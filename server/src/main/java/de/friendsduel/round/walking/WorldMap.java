package de.friendsduel.round.walking;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import org.jspecify.annotations.Nullable;
import tools.jackson.databind.json.JsonMapper;

/**
 * The fixed part of the world: its size, what always stands where, and the blocks nobody can walk
 * through. The web has a copy of the same file. What stands elsewhere in every half is up to the
 * game.
 */
public record WorldMap(
    int width, int height, WorldPlace start, WorldEdge edge, List<Prop> props, List<Block> blocks) {

  /** A thing to look at. Its place is the middle of its lower edge. */
  public record Prop(String kind, int x, int y, @Nullable String color) {}

  public record Block(int x, int y, int width, int height) {
    public boolean isWithin(int distance, double placeX, double placeY) {
      return placeX > x - distance
          && placeX < x + width + distance
          && placeY > y - distance
          && placeY < y + height + distance;
    }
  }

  /** The same world of which only the part inside the edge is open. */
  public WorldMap openTo(WorldEdge open) {
    return new WorldMap(width, height, start, open, props, blocks);
  }

  /** Reads the world from a file on the class path. */
  public static WorldMap read(String path) {
    try (InputStream file = WorldMap.class.getResourceAsStream(path)) {
      return JsonMapper.builder().build().readValue(file, WorldMap.class);
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
