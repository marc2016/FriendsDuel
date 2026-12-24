package de.friendsduel.world;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import org.jspecify.annotations.Nullable;
import tools.jackson.databind.json.JsonMapper;

/** The fixed world: its size, what stands where, and the blocks nobody can walk through. */
record WorldMap(
    int width, int height, Point start, Edge edge, List<Prop> props, List<Block> blocks) {

  record Point(int x, int y) {}

  /** The width of the fence on each side, which nobody can walk onto. */
  record Edge(int left, int top, int right, int bottom) {}

  /** A thing to look at. Its place is the middle of its lower edge. */
  record Prop(String kind, int x, int y, @Nullable String color) {}

  record Block(int x, int y, int width, int height) {}

  static WorldMap load(JsonMapper json) {
    try (InputStream file = WorldMap.class.getResourceAsStream("/world/world.json")) {
      return json.readValue(file, WorldMap.class);
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
