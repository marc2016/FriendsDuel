package de.friendsduel.round.bluffgame;

import de.friendsduel.bluff.BluffCatalog;
import de.friendsduel.bluff.BluffPack;
import de.friendsduel.bluff.BluffQuestion;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedBluffCatalog implements BluffCatalog {

  private List<BluffPack> packs = List.of();
  private List<BluffQuestion> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  final List<String> markedAsAsked = new ArrayList<>();

  void names(BluffPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(BluffQuestion... questions) {
    offered = List.of(questions);
  }

  @Override
  public List<BluffPack> packs() {
    return packs.stream().filter(pack -> pack.selectableQuestions() > 0).toList();
  }

  @Override
  public List<BluffPack> allPacks() {
    return packs;
  }

  @Override
  public List<BluffQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String questionId) {
    markedAsAsked.add(questionId);
  }
}
