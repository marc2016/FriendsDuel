package de.friendsduel.drawing;

import java.util.List;

public record DrawingTerm(
    String id,
    String pack,
    String term,
    String difficulty,
    List<String> accepted,
    List<String> nearMisses) {

  public DrawingTerm {
    accepted = List.copyOf(accepted);
    nearMisses = List.copyOf(nearMisses);
  }
}
