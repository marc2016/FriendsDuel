package de.friendsduel.places;

import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** A point on the map of Germany in degrees north and east. */
public record MapPoint(double latitude, double longitude) {

  // The edges of the drawn map, the same as in web/src/rounds/mapPin/germanyGrid.json.
  public static final double SOUTH = 47.1;
  public static final double NORTH = 55.2;
  public static final double WEST = 5.6;
  public static final double EAST = 15.3;

  private static final double EARTH_RADIUS_KM = 6371;
  private static final Pattern TEXT =
      Pattern.compile("(\\d{1,2}(?:\\.\\d{1,6})?) (\\d{1,2}(?:\\.\\d{1,6})?)");

  /** Reads a point as devices send it, such as {@code 51.3127 9.4797}, if it lies on the map. */
  public static Optional<MapPoint> read(String text) {
    Matcher numbers = TEXT.matcher(text.strip());
    return numbers.matches()
        ? Optional.of(
                new MapPoint(
                    Double.parseDouble(numbers.group(1)), Double.parseDouble(numbers.group(2))))
            .filter(MapPoint::isOnTheMap)
        : Optional.empty();
  }

  public String text() {
    return String.format(Locale.ROOT, "%.4f %.4f", latitude, longitude);
  }

  public boolean isOnTheMap() {
    return latitude >= SOUTH && latitude <= NORTH && longitude >= WEST && longitude <= EAST;
  }

  /** The distance as the crow flies in whole kilometres, as everybody reads and compares it. */
  public int kilometresTo(MapPoint other) {
    double north = Math.toRadians(other.latitude - latitude);
    double east = Math.toRadians(other.longitude - longitude);
    double chord =
        Math.pow(Math.sin(north / 2), 2)
            + Math.cos(Math.toRadians(latitude))
                * Math.cos(Math.toRadians(other.latitude))
                * Math.pow(Math.sin(east / 2), 2);
    return (int) Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(chord)));
  }

  /** The point this far away in this direction, moved onto the map if it lies beside it. */
  public MapPoint away(double kilometres, double radians) {
    double degrees = Math.toDegrees(kilometres / EARTH_RADIUS_KM);
    return new MapPoint(
        Math.clamp(latitude + degrees * Math.cos(radians), SOUTH, NORTH),
        Math.clamp(
            longitude + degrees * Math.sin(radians) / Math.cos(Math.toRadians(latitude)),
            WEST,
            EAST));
  }
}
