package de.friendsduel.drawing;

import de.friendsduel.room.RejectionException;
import java.util.ArrayList;
import java.util.List;

// The drawing of the running picture: its strokes in the order they were drawn, each with all
// its points so far.
public record Sheet(List<StrokePiece> strokes) {

  static final int MAX_STROKES = 1_000;
  static final int MAX_POINTS = 20_000;

  public Sheet {
    strokes = List.copyOf(strokes);
  }

  public static Sheet empty() {
    return new Sheet(List.of());
  }

  // Rejects a piece that does not continue the last stroke or start a later one, and any piece
  // that would make the drawing too big.
  public void requireRoomFor(StrokePiece piece) {
    StrokePiece last = strokes.isEmpty() ? null : strokes.getLast();
    boolean continuing = last != null && last.stroke() == piece.stroke();
    if (last != null && piece.stroke() < last.stroke()
        || continuing && !last.tool().equals(piece.tool())) {
      throw new RejectionException("Dieser Strich ist ungültig.");
    }
    int strokeCount = strokes.size() + (continuing ? 0 : 1);
    if (strokeCount > MAX_STROKES || pointCount() + piece.pointCount() > MAX_POINTS) {
      throw new RejectionException("Das Bild ist voll.");
    }
  }

  public Sheet with(StrokePiece piece) {
    List<StrokePiece> more = new ArrayList<>(strokes);
    if (!more.isEmpty() && more.getLast().stroke() == piece.stroke()) {
      StrokePiece last = more.removeLast();
      more.add(new StrokePiece(last.stroke(), last.tool(), last.points() + piece.points()));
    } else {
      more.add(piece);
    }
    return new Sheet(more);
  }

  int pointCount() {
    return strokes.stream().mapToInt(StrokePiece::pointCount).sum();
  }

  public List<String> texts() {
    return strokes.stream().map(StrokePiece::text).toList();
  }

  public Sheet withoutLastStroke() {
    return strokes.isEmpty() ? this : new Sheet(strokes.subList(0, strokes.size() - 1));
  }
}
