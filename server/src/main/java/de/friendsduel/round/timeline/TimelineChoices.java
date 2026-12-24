package de.friendsduel.round.timeline;

import java.util.List;

public record TimelineChoices(List<TimelineChoicePack> packs) {

  public record TimelineChoicePack(String id, String name, boolean hasCards) {}
}
