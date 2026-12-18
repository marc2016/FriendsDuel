package de.friendsduel.majority;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface MajorityCatalog {

  List<MajorityPack> packs();

  List<MajorityPack> allPacks();

  List<MajorityQuestion> pick(Optional<String> pack, int count, Set<String> excluded);

  void markAsked(String questionId);
}
