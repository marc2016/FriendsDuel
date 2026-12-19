package de.friendsduel.round.drawingguess;

import de.friendsduel.room.RejectionException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// A piece of a stroke as the drawing pad sends it: "<stroke>:<tool>:<points>". The stroke counts
// from 1 in each picture, the tool is 0 to 5 for the colours or e for the eraser, and every point
// is four characters, x and y each as two digits in base 36 on a sheet of 1000 × 750.
record StrokePiece(int stroke, String tool, String points) {

  static final int WIDTH = 1000;
  static final int HEIGHT = 750;
  static final int MAX_POINTS = 400;
  private static final Pattern FORM =
      Pattern.compile("([1-9][0-9]{0,3}):([0-5e]):((?:[0-9a-z]{4})+)");
  private static final String INVALID = "Dieser Strich ist ungültig.";

  static StrokePiece read(String text) {
    Matcher matcher = FORM.matcher(text);
    if (!matcher.matches()) {
      throw new RejectionException(INVALID);
    }
    String points = matcher.group(3);
    if (points.length() / 4 > MAX_POINTS) {
      throw new RejectionException(INVALID);
    }
    for (int at = 0; at < points.length(); at += 4) {
      int x = Integer.parseInt(points.substring(at, at + 2), 36);
      int y = Integer.parseInt(points.substring(at + 2, at + 4), 36);
      if (x > WIDTH || y > HEIGHT) {
        throw new RejectionException(INVALID);
      }
    }
    return new StrokePiece(Integer.parseInt(matcher.group(1)), matcher.group(2), points);
  }

  int pointCount() {
    return points.length() / 4;
  }

  String text() {
    return stroke + ":" + tool + ":" + points;
  }
}
