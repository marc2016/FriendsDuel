package de.friendsduel.round.majoritygame;

import java.util.List;

public record MajorityGameChoices(List<MajorityGamePack> packs) {

  public record MajorityGamePack(String id, String name, boolean hasQuestions) {}
}
