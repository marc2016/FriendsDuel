package de.friendsduel.round.estimationduel;

import java.util.List;

public record EstimationDuelChoices(List<EstimationDuelPack> packs) {

  public record EstimationDuelPack(String id, String name, boolean hasQuestions) {}
}
