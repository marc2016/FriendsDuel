package de.friendsduel.round.whoami;

import de.friendsduel.whoami.WhoAmICatalog;
import de.friendsduel.whoami.WhoAmIPack;
import de.friendsduel.whoami.WhoAmITerm;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedWhoAmICatalog implements WhoAmICatalog {

  private List<WhoAmIPack> packs = List.of();
  private List<WhoAmITerm> offered = List.of();
  Optional<String> pickedPack = Optional.empty();
  int pickedCount;
  final List<String> markedAsPlayed = new ArrayList<>();

  void names(WhoAmIPack... packs) {
    this.packs = List.of(packs);
  }

  void offers(WhoAmITerm... terms) {
    offered = List.of(terms);
  }

  @Override
  public List<WhoAmIPack> packs() {
    return packs.stream().filter(pack -> pack.selectableTerms() > 0).toList();
  }

  @Override
  public List<WhoAmIPack> allPacks() {
    return packs;
  }

  @Override
  public List<WhoAmITerm> pick(Optional<String> pack, int count, Set<String> excluded) {
    pickedPack = pack;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markPlayed(String termId) {
    markedAsPlayed.add(termId);
  }
}
