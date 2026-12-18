package de.friendsduel.round.bluffgame;

import java.util.List;

public record BluffGameChoices(List<BluffGamePack> packs) {

  public record BluffGamePack(String id, String name, boolean hasQuestions) {}
}
