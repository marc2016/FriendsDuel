package de.friendsduel.round.taboo;

import java.util.List;

public record TabooChoices(List<TabooChoicePack> packs) {

  public record TabooChoicePack(String id, String name, boolean hasCards) {}
}
