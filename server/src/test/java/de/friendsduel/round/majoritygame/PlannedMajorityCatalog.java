package de.friendsduel.round.majoritygame;

import de.friendsduel.majority.MajorityCatalog;
import de.friendsduel.majority.MajorityPack;
import de.friendsduel.majority.MajorityQuestion;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedMajorityCatalog implements MajorityCatalog {

  private List<MajorityPack> packs = List.of();
  private List<MajorityQuestion> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  final List<String> markedAsAsked = new ArrayList<>();

  void names(MajorityPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(MajorityQuestion... questions) {
    offered = List.of(questions);
  }

  @Override
  public List<MajorityPack> packs() {
    return packs;
  }

  @Override
  public List<MajorityPack> allPacks() {
    return packs;
  }

  @Override
  public List<MajorityQuestion> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String questionId) {
    markedAsAsked.add(questionId);
  }
}
