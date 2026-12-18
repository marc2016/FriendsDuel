package de.friendsduel.round.wordround;

import java.util.List;

public record WordRoundChoices(List<WordRoundPack> packs) {

  public record WordRoundPack(String id, String name, boolean hasCategories) {}
}
