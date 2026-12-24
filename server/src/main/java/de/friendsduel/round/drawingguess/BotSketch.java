package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.StrokePiece;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.MatchResult;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

// A drawing as a language model writes it down, one shape a line: "blau linie 100,200 300,400" or
// "rot ellipse 500,375 80,60", which is the centre and the two radii. What is no such line is
// left out, and what lies beside the sheet is moved to its edge.
final class BotSketch {

  static final int MAX_STROKES = 40;
  private static final int ELLIPSE_POINTS = 32;
  private static final int MAX_LINE_POINTS = 100;
  private static final Map<String, String> TOOLS =
      Map.of("schwarz", "0", "rot", "1", "blau", "2", "grün", "3", "gelb", "4", "braun", "5");
  private static final Pattern SHAPE =
      Pattern.compile("(schwarz|rot|blau|grün|gelb|braun)\\W+(linie|ellipse)\\W*(.*)");
  private static final Pattern PAIR = Pattern.compile("(\\d{1,4})\\s*,\\s*(\\d{1,4})");

  // Drawn by a bot that has no idea, so that the others see why nothing comes.
  static final List<StrokePiece> QUESTION_MARK =
      strokesOf(
          """
          schwarz linie 400,230 420,170 500,140 580,170 600,240 560,310 500,360 500,440
          schwarz ellipse 500,520 10,10
          """);

  private record Point(int x, int y) {}

  private BotSketch() {}

  static List<StrokePiece> strokesOf(String reply) {
    List<StrokePiece> strokes = new ArrayList<>();
    for (String line : reply.toLowerCase(Locale.GERMAN).lines().toList()) {
      if (strokes.size() < MAX_STROKES) {
        strokeOf(line, strokes.size() + 1).ifPresent(strokes::add);
      }
    }
    return List.copyOf(strokes);
  }

  private static Optional<StrokePiece> strokeOf(String line, int number) {
    Matcher shape = SHAPE.matcher(line);
    if (!shape.find()) {
      return Optional.empty();
    }
    List<Point> pairs =
        PAIR.matcher(shape.group(3))
            .results()
            .limit(MAX_LINE_POINTS)
            .map(BotSketch::point)
            .toList();
    if (pairs.size() < 2) {
      return Optional.empty();
    }
    List<Point> points =
        shape.group(2).equals("ellipse") ? ellipse(pairs.get(0), pairs.get(1)) : pairs;
    return Optional.of(
        new StrokePiece(
            number,
            TOOLS.get(shape.group(1)),
            points.stream()
                .map(point ->
                    digits(point.x(), StrokePiece.WIDTH) + digits(point.y(), StrokePiece.HEIGHT))
                .collect(Collectors.joining())));
  }

  private static Point point(MatchResult pair) {
    return new Point(Integer.parseInt(pair.group(1)), Integer.parseInt(pair.group(2)));
  }

  private static List<Point> ellipse(Point centre, Point radii) {
    return IntStream.rangeClosed(0, ELLIPSE_POINTS)
        .mapToObj(step -> {
          double angle = 2 * Math.PI * step / ELLIPSE_POINTS;
          return new Point(
              (int) Math.round(centre.x() + radii.x() * Math.cos(angle)),
              (int) Math.round(centre.y() + radii.y() * Math.sin(angle)));
        })
        .toList();
  }

  private static String digits(int value, int highest) {
    String digits = Integer.toString(Math.clamp(value, 0, highest), 36);
    return digits.length() == 1 ? "0" + digits : digits;
  }
}
