package de.friendsduel.round.museumnight;

import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.Ways;
import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import de.friendsduel.round.walking.WorldMap.Block;
import de.friendsduel.round.walking.WorldPlace;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;
import tools.jackson.databind.json.JsonMapper;

/**
 * The building. The web has a copy of the same file.
 *
 * @param places where a picture can hang: the lower edge of the wall below its middle
 */
record Museum(
    int width,
    int height,
    WorldEdge edge,
    List<Room> rooms,
    List<Block> walls,
    List<Exhibit> exhibits,
    List<WorldPlace> exits,
    List<Mount> cameras,
    List<Hook> places) {

  static final Museum MUSEUM = read();
  static final WorldMap FLOOR = MUSEUM.floor();
  static final Ways WAYS = new Ways(FLOOR);

  /** What no light goes through. */
  static final List<Block> OPAQUE =
      Stream.concat(
              MUSEUM.walls().stream(),
              MUSEUM.exhibits().stream().filter(Exhibit::high).map(Exhibit::block))
          .toList();

  private static final int EXIT_HALF_WIDTH = 26;
  private static final int EXIT_DEPTH = 26;

  record Room(String name, int x, int y, int width, int height) {
    double distanceTo(WorldPlace place) {
      return Math.hypot(
          place.x() - Math.clamp(place.x(), x, x + width),
          place.y() - Math.clamp(place.y(), y, y + height));
    }
  }

  /**
   * @param high whether it is so high that nobody can look over it
   */
  record Exhibit(String kind, int x, int y, boolean high, Block block) {}

  /**
   * @param angle the middle of what the camera can turn to, in degrees clockwise from the right
   */
  record Mount(int x, int y, int angle) {}

  record Hook(int x, int y, String picture) {}

  static boolean isOnTheMat(Walker walker) {
    return walker.y() >= MUSEUM.height() - MUSEUM.edge().bottom() - EXIT_DEPTH
        && MUSEUM.exits().stream()
            .anyMatch(exit -> Math.abs(walker.x() - exit.x()) <= EXIT_HALF_WIDTH);
  }

  /** The name of the nearest room, also for somebody in a doorway. */
  static String roomAt(WorldPlace place) {
    return MUSEUM.rooms().stream()
        .min(Comparator.comparingDouble(room -> room.distanceTo(place)))
        .orElseThrow()
        .name();
  }

  private WorldMap floor() {
    return new WorldMap(
        width,
        height,
        exits.getFirst(),
        edge,
        List.of(),
        Stream.concat(walls.stream(), exhibits.stream().map(Exhibit::block)).toList());
  }

  private static Museum read() {
    try (InputStream file = Museum.class.getResourceAsStream("/museum/museum.json")) {
      return JsonMapper.builder().build().readValue(file, Museum.class);
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
