package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingCatalog;
import de.friendsduel.drawing.DrawingPack;
import de.friendsduel.drawing.DrawingTerm;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedDrawingCatalog implements DrawingCatalog {

  private List<DrawingPack> packs = List.of();
  private List<DrawingTerm> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  Optional<String> pickedDifficulty = Optional.empty();
  int pickedCount;
  final List<String> markedAsDrawn = new ArrayList<>();

  void names(DrawingPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(DrawingTerm... terms) {
    offered = List.of(terms);
  }

  @Override
  public List<DrawingPack> packs() {
    return packs.stream().filter(pack -> pack.selectableTerms() > 0).toList();
  }

  @Override
  public List<DrawingPack> allPacks() {
    return packs;
  }

  @Override
  public List<DrawingTerm> pick(
      Optional<String> pack, Optional<String> difficulty, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedDifficulty = difficulty;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markDrawn(String termId) {
    markedAsDrawn.add(termId);
  }
}
