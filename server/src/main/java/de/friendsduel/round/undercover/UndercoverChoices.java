package de.friendsduel.round.undercover;

import java.util.List;

public record UndercoverChoices(List<UndercoverPackChoice> packs) {

  public record UndercoverPackChoice(String id, String name, boolean hasPairs) {}
}
