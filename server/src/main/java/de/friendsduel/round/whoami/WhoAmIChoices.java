package de.friendsduel.round.whoami;

import java.util.List;

public record WhoAmIChoices(List<WhoAmIChoicePack> packs) {

  public record WhoAmIChoicePack(String id, String name, boolean hasTerms) {}
}
