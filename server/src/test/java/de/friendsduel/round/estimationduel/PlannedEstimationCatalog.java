package de.friendsduel.round.estimationduel;

import de.friendsduel.estimation.EstimationCatalog;
import de.friendsduel.estimation.EstimationPack;
import de.friendsduel.estimation.EstimationQuestion;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedEstimationCatalog implements EstimationCatalog {

  private List<EstimationPack> packs = List.of();
  private List<EstimationQuestion> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  final List<String> markedAsAsked = new ArrayList<>();

  void names(EstimationPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(EstimationQuestion... questions) {
    offered = List.of(questions);
  }

  @Override
  public List<EstimationPack> packs() {
    return packs.stream().filter(pack -> pack.selectableQuestions() > 0).toList();
  }

  @Override
  public List<EstimationPack> allPacks() {
    return packs;
  }

  @Override
  public List<EstimationQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String questionId) {
    markedAsAsked.add(questionId);
  }
}
