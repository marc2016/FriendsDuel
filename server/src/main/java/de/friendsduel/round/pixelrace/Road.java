package de.friendsduel.round.pixelrace;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import tools.jackson.databind.json.JsonMapper;

/**
 * A closed track as the middle line of its road. Progress on it is counted in points of the line
 * and goes on over the laps, so one lap is as long as the list. The web computes the same in
 * web/src/rounds/pixelRace/race/road.ts.
 *
 * @param boxes where the rows of boxes stand, as parts of a lap
 */
record Road(TrackId id, List<Double> boxes, List<List<Double>> points) {

  static final double HALF_WIDTH = 24;

  /** So many points before and after the last place the nearest one is looked for. */
  private static final int NEAR = 4;

  private static final Map<TrackId, Road> ROADS =
      load().stream().collect(Collectors.toMap(Road::id, Function.identity()));

  /** The nearest place on the middle line. */
  record Place(double progress, double distance) {}

  static Road of(TrackId id) {
    return ROADS.get(id);
  }

  int lap() {
    return points.size();
  }

  private Spot point(int index) {
    List<Double> point = points.get(Math.floorMod(index, points.size()));
    return new Spot(point.get(0), point.get(1));
  }

  Spot at(double progress) {
    int index = (int) Math.floor(progress);
    double part = progress - index;
    Spot from = point(index);
    Spot to = point(index + 1);
    return new Spot(from.x() + (to.x() - from.x()) * part, from.y() + (to.y() - from.y()) * part);
  }

  double headingAt(double progress) {
    int index = (int) Math.floor(progress);
    Spot from = point(index);
    Spot to = point(index + 1);
    return Math.atan2(to.y() - from.y(), to.x() - from.x());
  }

  /** A place beside the middle line, to the right for a positive distance. */
  Spot beside(double progress, double distance) {
    Spot middle = at(progress);
    double heading = headingAt(progress);
    return new Spot(
        middle.x() - Math.sin(heading) * distance, middle.y() + Math.cos(heading) * distance);
  }

  /** Looks only close to the last place, so that nobody jumps to another part of the track. */
  Place nearest(double x, double y, double progress) {
    int around = (int) Math.floor(progress);
    Place best = new Place(progress, Double.POSITIVE_INFINITY);
    for (int index = around - NEAR; index <= around + NEAR; index++) {
      Spot from = point(index);
      Spot to = point(index + 1);
      double byX = to.x() - from.x();
      double byY = to.y() - from.y();
      double part =
          Math.clamp(
              ((x - from.x()) * byX + (y - from.y()) * byY) / (byX * byX + byY * byY), 0.0, 1.0);
      double distance = new Spot(from.x() + byX * part, from.y() + byY * part).distanceTo(x, y);
      if (distance < best.distance()) {
        best = new Place(index + part, distance);
      }
    }
    return best;
  }

  /** Three boxes side by side in every row. */
  List<Spot> boxSpots() {
    return boxes.stream()
        .flatMap(part ->
            Stream.of(-RaceRules.ROW_WIDTH, 0.0, RaceRules.ROW_WIDTH)
                .map(beside -> beside(part * lap(), beside)))
        .toList();
  }

  private static List<Road> load() {
    try (InputStream file = Road.class.getResourceAsStream("/racing/tracks.json")) {
      return List.of(JsonMapper.builder().build().readValue(file, Road[].class));
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }
}
