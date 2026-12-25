package de.friendsduel.round.countryoutlines;

import java.util.List;

public record CountryOutlinesChoices(List<OutlineChoicePack> packs) {

  public record OutlineChoicePack(String id, String name, boolean hasOutlines) {}
}
