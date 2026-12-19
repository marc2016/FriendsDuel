package de.friendsduel.round.drawingguess;

import java.util.List;

public record DrawingGuessChoices(List<DrawingGuessChoicePack> packs) {

  public record DrawingGuessChoicePack(String id, String name, boolean hasTerms) {}
}
